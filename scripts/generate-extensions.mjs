/**
 * generate-extensions.mjs
 * ---------------------------------------------------------------------------
 * Derives the VeraLex "extensions beyond RadLex" documentation directly from
 * the ontology data, so the table can never drift from the graph.
 *
 * Policy: ADDITIONS ONLY.
 *   - Added concepts   = every node whose id does NOT start with "RID"
 *                        (i.e. it has no RadLex identifier).
 *   - Added relations  = every edge whose relation is "variant" or
 *                        "anastomosis" (RadLex models neither variant origins
 *                        nor collateral pathways).
 * Standard branch_of edges are treated as part of introducing a concept and
 * are surfaced via each added concept's Parent column, not listed separately.
 *
 * Outputs (into ../ontology):
 *   EXTENSIONS.md              human-readable, GitHub-rendered
 *   extensions-concepts.csv    machine-readable added concepts
 *   extensions-relations.csv   machine-readable added relations
 *
 * Run:  node scripts/generate-extensions.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, "..", "ontology");
const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));

const nodes = read("nodes.json");
const edges = read("edges.json");
const references = read("references.json");
const veraid = read("veraid-map.json");
const regions = read("regions.json");
const manifest = read("manifest.json");

const byId = new Map(nodes.map((n) => [n.id, n]));
const isRadlex = (id) => /^RID\d/.test(id);

// Prefix -> granularity basis (what kind of sub-anatomy this extension encodes)
const BASIS = {
  SEG: "Hepatic segmental (Couinaud)",
  REN: "Renal segmental (Graves)",
  SPL: "Splenic branch",
  PAN: "Pancreatic branch",
  GI: "GI sub-branch / arcade",
  ADR: "Adrenal branch",
  PEL: "Pelvic sub-branch",
};
const basisOf = (id) => BASIS[(id.match(/^[A-Z]+/) || ["?"])[0]] || "Other";

const veraidOf = (id) => veraid[id] || "—";
const refShort = (key) => references[key]?.short || key;
const regionLabel = (r) => regions.labels?.[r] || r;

// Standard (branch_of) parent of a node, if any.
const parentOf = (id) => {
  const e = edges.find((x) => x.target === id && x.relation === "branch_of");
  return e ? byId.get(e.source) : null;
};

// ---- Added concepts -------------------------------------------------------
const addedConcepts = nodes
  .filter((n) => !isRadlex(n.id))
  .map((n) => {
    const p = parentOf(n.id);
    const parentLabel = p ? `${p.name} (${veraidOf(p.id)})` : "—";
    const refKeys = n.refs || [];
    return {
      veraid: veraidOf(n.id),
      internalId: n.id,
      concept: n.name,
      parent: parentLabel,
      region: regionLabel(n.region),
      basis: basisOf(n.id),
      fmaid: n.fmaid || "",
      fmaName: n.fmaName || "",
      refKeys,
      sources: refKeys.map(refShort).join("; ") || "—",
    };
  })
  .sort((a, b) => a.veraid.localeCompare(b.veraid));

// ---- Added relations (variant + anastomosis) ------------------------------
const addedRelations = edges
  .filter((e) => e.relation === "variant" || e.relation === "anastomosis")
  .map((e) => {
    const s = byId.get(e.source);
    const t = byId.get(e.target);
    const refKeys = e.refs || [];
    return {
      veraid: e.veraid || "—",
      relation: e.relation,
      from: s ? s.name : e.source,
      to: t ? t.name : e.target,
      name: e.variantName || e.label || "—",
      prevalence: e.prevalenceRange || "—",
      refKeys,
      sources: refKeys.map(refShort).join("; ") || "—",
    };
  })
  .sort((a, b) => a.relation.localeCompare(b.relation) || a.from.localeCompare(b.from));

// ---- CSV helpers ----------------------------------------------------------
const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (rows, cols) =>
  [cols.map((c) => c.header).join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c.key])).join(","))].join("\n") + "\n";

writeFileSync(
  join(DATA, "extensions-concepts.csv"),
  toCsv(addedConcepts, [
    { header: "VERAID", key: "veraid" },
    { header: "Internal ID", key: "internalId" },
    { header: "Concept", key: "concept" },
    { header: "Parent (VERAID)", key: "parent" },
    { header: "Region", key: "region" },
    { header: "Granularity basis", key: "basis" },
    { header: "Sources", key: "sources" },
  ])
);
writeFileSync(
  join(DATA, "extensions-relations.csv"),
  toCsv(addedRelations, [
    { header: "VERAREL", key: "veraid" },
    { header: "Relation", key: "relation" },
    { header: "From", key: "from" },
    { header: "To", key: "to" },
    { header: "Variant / collateral", key: "name" },
    { header: "Prevalence", key: "prevalence" },
    { header: "Sources", key: "sources" },
  ])
);

// ---- Markdown -------------------------------------------------------------
const mdRow = (cells) => `| ${cells.join(" | ")} |`;
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|");

// Render each source as a clickable link. Articles resolve by DOI; books by
// their catalog/publisher URL, falling back to an ISBN resolver. Plain text if none.
const mdLink = (key) => {
  const ref = references[key];
  const label = esc(ref?.short || key);
  const href = ref?.doi
    ? `https://doi.org/${ref.doi}`
    : ref?.url
    ? ref.url
    : ref?.isbn
    ? `https://search.worldcat.org/isbn/${ref.isbn}`
    : "";
  return href ? `[${label}](${href})` : label;
};
const mdSources = (keys) => (keys && keys.length ? keys.map(mdLink).join("; ") : "—");

// FMA cross-reference: linked to BioPortal when the numeric ID is known,
// otherwise the confirmed FMA class name with the ID marked pending.
const mdFma = (row) => {
  if (row.fmaid) {
    const num = row.fmaid.replace(/^FMA:/, "");
    const href = `https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma${num}`;
    return `[${esc(row.fmaid)}](${href})`;
  }
  if (row.fmaName) return `${esc(row.fmaName)} _(ID pending)_`;
  return "—";
};

const conceptCountsByBasis = addedConcepts.reduce((m, r) => ((m[r.basis] = (m[r.basis] || 0) + 1), m), {});
const relCounts = addedRelations.reduce((m, r) => ((m[r.relation] = (m[r.relation] || 0) + 1), m), {});

const totalNodes = nodes.length;
const radlexNodes = nodes.filter((n) => isRadlex(n.id)).length;

const md = `# VeraLex extensions to the RadLex ontology

_${manifest.coverage}, ${manifest.version}. This file is generated automatically from the ontology data
by \`scripts/generate-extensions.mjs\` — do not edit by hand; re-run the generator._

VeraLex (Vascular Evidence-based Reference Anatomy) extends RadLex with additional
arterial granularity drawn from the peer-reviewed literature. This document lists
**additions only**: concepts and relations present in VeraLex that RadLex does not
provide. It does not attempt a full structural diff of shared concepts.

**Sourcing.** Every concept carries provenance: a RadLex identifier (RIDxxxxx)
and/or a Foundational Model of Anatomy cross-reference (FMA:xxxxx). Variant origins
and anastomoses cite primary literature. Where a structure is in neither standard
ontology and no single study applies, *Uflacker's Atlas of Vascular Anatomy*
(3rd ed., 2020) is used as a general reference. Source labels below link to a DOI
where one exists, otherwise to the publisher/catalog record.

> **Provenance.** RadLex® is a registered trademark of the Radiological Society of
> North America (RSNA). VeraLex is an independent, research-oriented extension and is
> **not affiliated with, endorsed by, or reviewed by RSNA or the RadLex project.**
> RadLex identifiers (RIDxxxxx) are used here for interoperability only.

## Summary

- Total concepts in graph: **${totalNodes}** — ${radlexNodes} carrying RadLex identifiers, **${addedConcepts.length}** VeraLex-added.
- Added relations: **${addedRelations.length}** total (${Object.entries(relCounts).map(([k, v]) => `${v} ${k}`).join(", ")}).
- Added concepts by granularity basis: ${Object.entries(conceptCountsByBasis).sort().map(([k, v]) => `${k} (${v})`).join(", ")}.

## Added concepts (${addedConcepts.length})

Nodes introduced by VeraLex that have no RadLex identifier. Parent shows the
concept each attaches to, identified by its VERAID. FMA gives the Foundational
Model of Anatomy cross-reference where the concept is canonical.

${mdRow(["VERAID", "Concept", "Parent", "Region", "FMA", "Sources"])}
${mdRow(["---", "---", "---", "---", "---", "---"])}
${addedConcepts
  .map((r) => mdRow([esc(r.veraid), esc(r.concept), esc(r.parent), esc(r.region), mdFma(r), mdSources(r.refKeys)]))
  .join("\n")}

## Added relations (${addedRelations.length})

Variant origins and anastomoses (collateral pathways). RadLex encodes neither
variant arterial origins nor named anastomoses, so all rows below are additions.

${mdRow(["VERAREL", "Relation", "From", "To", "Variant / collateral", "Prevalence", "Sources"])}
${mdRow(["---", "---", "---", "---", "---", "---", "---"])}
${addedRelations
  .map((r) => mdRow([esc(r.veraid), esc(r.relation), esc(r.from), esc(r.to), esc(r.name), esc(r.prevalence), mdSources(r.refKeys)]))
  .join("\n")}

---

_${manifest.name} ${manifest.version} — generated ${new Date().toISOString().slice(0, 10)} from \`ontology/nodes.json\` and \`ontology/edges.json\`._
`;

writeFileSync(join(DATA, "EXTENSIONS.md"), md);

console.log(
  `Wrote EXTENSIONS.md, extensions-concepts.csv (${addedConcepts.length}), extensions-relations.csv (${addedRelations.length})`
);
