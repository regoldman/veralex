/**
 * search.js
 * ---------------------------------------------------------------------------
 * Search index over the VeraLex ontology. Kept separate from the viewer so the
 * matching rules can be reasoned about (and changed) without touching d3.
 *
 * The index covers BOTH namespaces and always spans the whole ontology — never
 * only what happens to be on screen. The viewer is responsible for revealing a
 * result that the current depth / region / relation filters are hiding; if
 * search silently skipped filtered-out entities, a query for a variant origin
 * would return nothing whenever the Variants toggle was off, which reads as a
 * broken search rather than an active filter.
 *
 * Searchable fields
 *   concepts   name, description, region label, VERAID, internal id (RadLex RID
 *              where present), FMA id and FMA name, derived acronym
 *   relations  VERAREL, relation type, label, description, prevalence range,
 *              classification names and descriptions, and the names + VERAIDs
 *              of both endpoint concepts
 */

// Words that carry no discriminating power in an arterial name.
const STOPWORDS = new Set(["a", "aa", "artery", "arteries", "of", "the", "and", "to"]);

/** Fold case and punctuation so "R. middle rectal a." and "r middle rectal" agree. */
export function normalize(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")   // strip diacritics
    .replace(/[\u2010-\u2015]/g, "-")  // normalize the dash family
    .replace(/[.,()/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Derive acronym candidates from a vessel name.
 *
 * Clinicians search "SMA", not "Superior mesenteric a." Node names are written
 * out, so without this an abbreviation matches nothing. Two candidates are
 * produced because the trailing "A" for *artery* is sometimes part of the
 * abbreviation and sometimes not: "Superior mesenteric a." yields both "sm"
 * and "sma".
 *
 * These are DERIVED, not authored. They cover initialisms (SMA, CHA, LGA, IIA)
 * but cannot cover contractions such as GDA for "Gastroduodenal a." Authored
 * `aliases` in nodes.json would supersede this.
 */
export function acronyms(name) {
  const words = normalize(name).split(" ").filter((w) => w && !STOPWORDS.has(w));
  if (words.length === 0) return [];
  const base = words.map((w) => w[0]).join("");
  if (base.length < 2) return [base + "a"];
  return [base, base + "a"];
}

/** Stable, citable key for a result row. */
const conceptKey = (veraid, nodeId) => veraid || nodeId;
const relationKey = (edge, i) => edge.veraid || `edge-${i}`;

/**
 * Build the searchable index once, at module scope in the viewer.
 * Fields are weighted; the weight is the score awarded for a substring hit.
 */
export function buildIndex({ nodes, edges, veraidMap, regionLabels }) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const entries = [];

  for (const n of nodes) {
    const veraid = veraidMap[n.id] || "";
    const acr = acronyms(n.name);
    entries.push({
      kind: "concept",
      key: conceptKey(veraid, n.id),
      id: veraid,
      nodeId: n.id,
      node: n,
      level: n.level,
      region: n.region,
      label: n.name,
      sublabel: regionLabels[n.region] || n.region,
      fields: [
        { text: normalize(n.name), weight: 600, name: true },
        { text: normalize(veraid), weight: 1000, exactOnly: true },
        { text: normalize(n.id), weight: 900, exactOnly: true },
        { text: normalize(n.fmaid), weight: 900, exactOnly: true },
        ...acr.map((a) => ({ text: a, weight: 850, exactOnly: true })),
        { text: normalize(n.fmaName), weight: 400 },
        { text: normalize(regionLabels[n.region] || n.region), weight: 250 },
        { text: normalize(n.desc), weight: 150 },
      ].filter((f) => f.text),
    });
  }

  edges.forEach((e, i) => {
    const src = byId.get(e.source);
    const tgt = byId.get(e.target);
    const classText = (e.classifications || [])
      .map((c) => `${c.name || ""} ${c.type || ""} ${c.desc || ""}`)
      .join(" ");
    entries.push({
      kind: "relation",
      key: relationKey(e, i),
      id: e.veraid || "",
      edge: e,
      relation: e.relation,
      sourceId: e.source,
      targetId: e.target,
      // Deepest endpoint governs whether the depth slider is hiding this edge.
      level: Math.max(src?.level ?? 0, tgt?.level ?? 0),
      regions: [src?.region, tgt?.region].filter(Boolean),
      label: `${src?.name || e.source} → ${tgt?.name || e.target}`,
      sublabel: e.label || e.prevalenceRange || e.relation,
      fields: [
        { text: normalize(e.veraid), weight: 1000, exactOnly: true },
        { text: normalize(`${src?.name || ""} ${tgt?.name || ""}`), weight: 550, name: true },
        { text: normalize(e.label), weight: 500, name: true },
        ...acronyms(src?.name || "").map((a) => ({ text: a, weight: 450, exactOnly: true })),
        ...acronyms(tgt?.name || "").map((a) => ({ text: a, weight: 450, exactOnly: true })),
        { text: normalize(classText), weight: 350 },
        { text: normalize(e.relation), weight: 300 },
        { text: normalize(e.prevalenceRange), weight: 250 },
        { text: normalize(e.desc), weight: 150 },
        { text: normalize(veraidMap[e.source]), weight: 700, exactOnly: true },
        { text: normalize(veraidMap[e.target]), weight: 700, exactOnly: true },
      ].filter((f) => f.text),
    });
  });

  return entries;
}

/** Score one entry against one normalized query. Returns 0 for no match. */
function scoreEntry(entry, q) {
  let best = 0;
  // Very short queries are almost always laterality ("r", "l") or an initialism.
  // They must land on a word boundary, and must not prefix-match identifiers —
  // otherwise "r" matches the id "rid34540_l" and a search for the RIGHT vessel
  // ties with the LEFT one.
  const short = q.length <= 2;

  for (const f of entry.fields) {
    if (f.exactOnly) {
      if (f.text === q) best = Math.max(best, f.weight + 100);
      else if (!short && f.text.startsWith(q)) best = Math.max(best, f.weight);
      continue;
    }
    const at = f.text.indexOf(q);
    if (at === -1) continue;
    const atBoundary = at === 0 || f.text[at - 1] === " ";
    if (short && !atBoundary) continue;
    let s = f.weight;
    if (f.text === q) s += 300;
    else if (at === 0) s += 150;
    else if (atBoundary) s += 75;
    if (f.name) s += 50;
    best = Math.max(best, s);
  }
  return best;
}

/**
 * Rank entries against a raw query string.
 * Multi-word queries are AND-ed: every token must land somewhere in the entry,
 * so "sma replaced hepatic" narrows rather than widens.
 */
export function search(index, rawQuery, limit = 12) {
  const q = normalize(rawQuery);
  if (q.length < 2) return [];
  const tokens = q.split(" ").filter(Boolean);

  const results = [];
  for (const entry of index) {
    // A contiguous phrase hit is far stronger evidence than the same words
    // scattered across different fields, so it carries a decisive bonus.
    const phrase = scoreEntry(entry, q);
    let total = phrase > 0 && tokens.length > 1 ? phrase + 300 : phrase;
    if (tokens.length > 1) {
      let all = true;
      let sum = 0;
      for (const t of tokens) {
        const s = scoreEntry(entry, t);
        if (s === 0) { all = false; break; }
        sum += s;
      }
      if (!all && total === 0) continue;
      total = Math.max(total, all ? Math.round(sum / tokens.length) + 50 : 0);
    }
    if (total > 0) results.push({ entry, score: total });
  }

  results.sort((a, b) =>
    b.score - a.score ||
    a.entry.label.length - b.entry.label.length ||   // prefer the more specific name
    a.entry.label.localeCompare(b.entry.label)
  );
  return results.slice(0, limit).map((r) => r.entry);
}
