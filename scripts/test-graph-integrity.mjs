import assert from "node:assert/strict";
import { graphIntegrityErrors } from "./graph-integrity.mjs";

const node = (id, level) => ({ id, level });
const edge = (veraid, source, target, relation = "branch_of") => ({
  veraid,
  source,
  target,
  relation,
});

const validNodes = [node("ROOT", 0), node("A", 1), node("B", 2)];
const validEdges = [
  edge("VERAREL0001", "ROOT", "A"),
  edge("VERAREL0002", "A", "B"),
];

assert.deepEqual(graphIntegrityErrors(validNodes, validEdges), []);

const messages = (nodes, edges) => graphIntegrityErrors(nodes, edges).join("\n");

assert.match(
  messages([node("A", 0)], [edge("VERAREL0001", "A", "A")]),
  /self-loop/
);

assert.match(
  messages(validNodes, [...validEdges, edge("VERAREL0003", "ROOT", "A")]),
  /duplicates VERAREL0001/
);

assert.match(
  messages(validNodes, [...validEdges, edge("VERAREL0003", "B", "ROOT")]),
  /branch_of cycle: ROOT -> A -> B -> ROOT/
);

assert.doesNotMatch(
  messages(validNodes, [...validEdges, edge("VERAREL0003", "B", "ROOT", "anastomosis")]),
  /cycle/
);

assert.match(
  messages([...validNodes, node("ISOLATED", 1)], validEdges),
  /Node ISOLATED is isolated/
);

assert.match(
  messages([node("ROOT", -1), node("A", 1)], [edge("VERAREL0001", "ROOT", "A")]),
  /invalid level -1/
);

console.log("Graph integrity tests passed.");
