/**
 * next-veraid.mjs
 * ---------------------------------------------------------------------------
 * Reports the next free identifier in each VeraLex namespace, so you don't have
 * to scan the data files by hand when adding a concept or a relation.
 *
 *   node scripts/next-veraid.mjs          # next free id in both namespaces
 *   node scripts/next-veraid.mjs 5        # next 5 free ids in both namespaces
 *
 * VeraLex uses two namespaces, both permanent and never reused:
 *   VERAID####   concepts  (nodes) - mapped externally in ontology/veraid-map.json
 *   VERAREL####  relations (edges) - stored inline on the edge object
 *
 * Identifiers are allocated from the high-water mark, never from gaps: a gap
 * means something was retired, and its number stays retired.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "ontology");
const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));

const count = Math.max(1, parseInt(process.argv[2] || "1", 10) || 1);

/** Highest number in use for a namespace, given a list of identifier strings. */
const highWater = (ids, prefix) =>
  ids
    .filter((v) => typeof v === "string" && v.startsWith(prefix))
    .map((v) => parseInt(v.slice(prefix.length), 10))
    .filter((n) => Number.isFinite(n))
    .reduce((a, b) => Math.max(a, b), 0);

const report = (label, prefix, ids) => {
  const max = highWater(ids, prefix);
  const next = Array.from({ length: count }, (_, i) => prefix + String(max + 1 + i).padStart(4, "0"));
  const used = new Set(
    ids.filter((v) => typeof v === "string" && v.startsWith(prefix))
       .map((v) => parseInt(v.slice(prefix.length), 10))
  );
  const gaps = [];
  for (let i = 1; i < max; i++) if (!used.has(i)) gaps.push(prefix + String(i).padStart(4, "0"));

  console.log(`${label}`);
  console.log(`  in use   : ${used.size}  (high-water ${prefix}${String(max).padStart(4, "0")})`);
  console.log(`  next free: ${next.join(", ")}`);
  if (gaps.length) console.log(`  retired  : ${gaps.join(", ")}  (never reuse)`);
};

report("Concepts  (nodes, veraid-map.json)", "VERAID", Object.values(read("veraid-map.json")));
console.log("");
report("Relations (edges, inline veraid)", "VERAREL", read("edges.json").map((e) => e.veraid));
