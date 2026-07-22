/**
 * test-search.mjs
 * ---------------------------------------------------------------------------
 * Ranking regression tests for the viewer's search index:  npm run test:search
 *
 * Search ranking is the kind of thing that degrades silently — a weight change
 * made to fix one query quietly breaks another, and nothing throws. These cases
 * pin the behaviours that matter clinically.
 *
 * Depends only on src/search.js, which imports nothing but the ontology JSON,
 * so this runs on a bare clone with no build step.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildIndex, search, acronyms } from "../src/search.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(readFileSync(join(ROOT, "ontology", f), "utf8"));

const index = buildIndex({
  nodes: read("nodes.json"),
  edges: read("edges.json"),
  veraidMap: read("veraid-map.json"),
  regionLabels: read("regions.json").labels,
});

let failures = 0;
const check = (desc, ok, detail = "") => {
  if (ok) return;
  failures++;
  console.log(`  ✗ ${desc}${detail ? ` — ${detail}` : ""}`);
};

/** The top hit for `query` must have this exact label. */
const topIs = (query, expected) => {
  const hit = search(index, query, 1)[0];
  check(`"${query}" ranks "${expected}" first`, hit && hit.label === expected,
    hit ? `got "${hit.label}"` : "no results");
};

/** The top hit for `query` must have this identifier. */
const topId = (query, expected) => {
  const hit = search(index, query, 1)[0];
  check(`"${query}" resolves to ${expected}`, hit && hit.id === expected,
    hit ? `got ${hit.id}` : "no results");
};

/** Something matching `substring` must appear within the first `n` results. */
const within = (query, substring, n = 3) => {
  const hits = search(index, query, n);
  check(`"${query}" surfaces "${substring}" in the top ${n}`,
    hits.some((h) => h.label.toLowerCase().includes(substring.toLowerCase())),
    hits.map((h) => h.label).join(" | ") || "no results");
};

// ── Laterality ─────────────────────────────────────────────────────────────
// Regression: the token "r" used to prefix-match the internal id "rid34540_l",
// tying both sides and letting alphabetical order surface the LEFT vessel for
// a right-sided query. Picking the wrong side is a clinically wrong answer.
topIs("R. inferior epigastric", "R. inferior epigastric a.");
topIs("L. inferior epigastric", "L. inferior epigastric a.");
topIs("r obturator", "R. obturator a.");
topIs("l obturator", "L. obturator a.");

// ── Abbreviations ──────────────────────────────────────────────────────────
// Node names are written out; clinicians type initialisms.
topIs("SMA", "Superior mesenteric a.");
topIs("CHA", "Common hepatic a.");
topIs("IMA", "Inferior mesenteric a.");
topIs("LGA", "Left gastric a.");

// ── Identifiers ────────────────────────────────────────────────────────────
topId("VERAID0079", "VERAID0079");
topId("VERAREL0137", "VERAREL0137");
check("a partial identifier does not match numerically adjacent ids",
  search(index, "VERAID013", 20).every((h) => h.kind !== "concept" || h.id.startsWith("VERAID013")));

// ── Named anatomy and variants ─────────────────────────────────────────────
topIs("arc of riolan", "Arc of Riolan");
topIs("celiac trunk", "Celiac trunk");
within("michel iii", "Right hepatic");
within("corona mortis", "obturator");
within("replaced right hepatic", "Right hepatic");

// ── Both namespaces are searchable ─────────────────────────────────────────
const kinds = new Set(search(index, "hepatic", 12).map((h) => h.kind));
check("a common term returns both concepts and relations", kinds.has("concept") && kinds.has("relation"));

// ── Query hygiene ──────────────────────────────────────────────────────────
check("single-character queries return nothing", search(index, "a").length === 0);
check("empty queries return nothing", search(index, "   ").length === 0);
check("acronyms() derives both forms", acronyms("Superior mesenteric a.").includes("sma"));

// ── Report ─────────────────────────────────────────────────────────────────
console.log(`Search index: ${index.length} entries (${index.filter((e) => e.kind === "concept").length} concepts, ${index.filter((e) => e.kind === "relation").length} relations).`);
if (failures) {
  console.error(`\nSEARCH TESTS FAILED: ${failures} failure(s).`);
  process.exit(1);
}
console.log("\nSEARCH TESTS PASSED.");
