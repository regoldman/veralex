/**
 * validate.mjs
 * ---------------------------------------------------------------------------
 * Checks the invariants that keep VeraLex citable and internally consistent.
 * Run before committing changes to the ontology:  node scripts/validate.mjs
 * Exits non-zero (fails CI) if any error is found.
 *
 * Invariants enforced:
 *   Nodes       - unique id; required fields (id, name, region, level); >= 1 ref.
 *   Edges       - source & target exist; relation in {branch_of, variant,
 *                 anastomosis}; >= 1 ref.
 *   References  - each has short + full and exactly one identifier (doi | isbn);
 *                 every ref key used by a node/edge resolves; no unused refs (warn).
 *   VERAIDs     - every node id maps to a VERAID; VERAIDs are unique; every
 *                 VERAID maps to an existing node id.
 *   VERARELs    - every edge carries an inline veraid of the form VERAREL####;
 *                 they are unique and never collide with the concept namespace.
 *   Regions     - every node.region has a color and a label.
 *   Graph       - no self-loops, duplicate relations, isolated nodes, or
 *                 branch_of cycles; levels are non-negative integers.
 *
 * VeraLex uses two identifier namespaces, both permanent and never reused:
 *   VERAID####   concepts  (nodes)     - mapped externally in veraid-map.json
 *   VERAREL####  relations (edges)     - stored inline on the edge object
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { graphIntegrityErrors } from "./graph-integrity.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "ontology");
const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));

const nodes = read("nodes.json");
const edges = read("edges.json");
const references = read("references.json");
const veraid = read("veraid-map.json");
const regions = read("regions.json");

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const RELATIONS = new Set(["branch_of", "variant", "anastomosis"]);
const hasRef = (x) => Array.isArray(x.refs) && x.refs.length > 0;

// Identifier namespaces. VERAREL is deliberately not a superstring of VERAID so
// that a pattern matching one can never partially match the other.
const CONCEPT_ID = /^VERAID\d{4}$/;
const RELATION_ID = /^VERAREL\d{4}$/;

// --- Nodes ---
const nodeIds = new Set();
for (const n of nodes) {
  if (!n.id) { err(`Node with no id: ${JSON.stringify(n).slice(0, 60)}`); continue; }
  if (nodeIds.has(n.id)) err(`Duplicate node id: ${n.id}`);
  nodeIds.add(n.id);
  for (const f of ["name", "region", "level"]) {
    if (n[f] === undefined || n[f] === null || n[f] === "") err(`Node ${n.id} missing field: ${f}`);
  }
  // Provenance: a node is authoritative if it carries a RadLex RID (in its id),
  // an FMA cross-reference, OR at least one bibliographic reference.
  const isRadlex = /^RID\d/.test(n.id);
  const hasFma = typeof n.fmaName === "string" && n.fmaName.length > 0;
  if (n.fmaid && !/^FMA:\d+$/.test(n.fmaid)) err(`Node ${n.id} has malformed fmaid "${n.fmaid}" (expected FMA:<digits>)`);
  if (!hasRef(n) && !isRadlex && !hasFma) err(`Node ${n.id} (${n.name || "?"}) has no provenance (needs a RadLex RID, an FMA mapping, or a reference)`);
  if (n.region && !(regions.colors?.[n.region] && regions.labels?.[n.region]))
    err(`Node ${n.id} region "${n.region}" missing color/label in regions.json`);
}

// --- Edges ---
const seenRelationIds = new Set();
edges.forEach((e, i) => {
  const tag = `Edge[${i}] ${e.veraid || "(no veraid)"} ${e.source} -> ${e.target}`;
  if (!nodeIds.has(e.source)) err(`${tag}: source is not a node`);
  if (!nodeIds.has(e.target)) err(`${tag}: target is not a node`);
  if (!RELATIONS.has(e.relation)) err(`${tag}: invalid relation "${e.relation}"`);
  if (!hasRef(e)) err(`${tag} (${e.relation}) has no reference`);

  // Relation identifier: present, well-formed, unique, correct namespace.
  if (!e.veraid) {
    err(`${tag}: missing veraid (expected VERAREL#### — run scripts/next-veraid.mjs)`);
  } else if (CONCEPT_ID.test(e.veraid)) {
    err(`${tag}: uses a concept identifier "${e.veraid}"; relations use VERAREL####`);
  } else if (!RELATION_ID.test(e.veraid)) {
    err(`${tag}: malformed veraid "${e.veraid}" (expected VERAREL followed by 4 digits)`);
  } else if (seenRelationIds.has(e.veraid)) {
    err(`${tag}: duplicate relation identifier ${e.veraid}`);
  } else {
    seenRelationIds.add(e.veraid);
  }
});

// --- References ---
const usedRefs = new Set();
[...nodes, ...edges].forEach((x) => (x.refs || []).forEach((r) => usedRefs.add(r)));
for (const [key, ref] of Object.entries(references)) {
  if (!ref.short) err(`Reference ${key} missing "short"`);
  if (!ref.full) err(`Reference ${key} missing "full"`);
  const hasDoi = typeof ref.doi === "string" && ref.doi.length > 0;
  const hasIsbn = typeof ref.isbn === "string" && ref.isbn.length > 0;
  if (hasDoi === hasIsbn) err(`Reference ${key} must have exactly one identifier (doi OR isbn)`);
  if (!usedRefs.has(key)) warn(`Reference ${key} is defined but never used`);
}
for (const r of usedRefs) if (!references[r]) err(`Referenced key "${r}" is not defined in references.json`);

// --- VERAIDs ---
const seenVeraid = new Set();
for (const id of nodeIds) if (!veraid[id]) err(`Node ${id} has no VERAID in veraid-map.json`);
for (const [id, vid] of Object.entries(veraid)) {
  if (!nodeIds.has(id)) err(`VERAID map has entry for unknown node id: ${id}`);
  if (seenVeraid.has(vid)) err(`Duplicate VERAID: ${vid}`);
  seenVeraid.add(vid);
  if (RELATION_ID.test(vid)) err(`Node ${id} uses a relation identifier "${vid}"; concepts use VERAID####`);
  else if (!CONCEPT_ID.test(vid)) err(`Node ${id} has malformed VERAID "${vid}" (expected VERAID followed by 4 digits)`);
}

// --- Graph structure ---
graphIntegrityErrors(nodes, edges).forEach(err);

// --- Report ---
console.log(`Checked ${nodes.length} nodes, ${edges.length} edges, ${Object.keys(references).length} references.`);
console.log(`Identifiers: ${seenVeraid.size} concept (VERAID), ${seenRelationIds.size} relation (VERAREL).`);
warnings.forEach((w) => console.log(`  ⚠ ${w}`));
if (errors.length) {
  errors.forEach((e) => console.log(`  ✗ ${e}`));
  console.error(`\nVALIDATION FAILED: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`\nVALIDATION PASSED${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
