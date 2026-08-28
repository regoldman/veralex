/**
 * Return structural errors that would make the ontology graph ambiguous or
 * unsafe to traverse. Kept separate from validate.mjs so the rules can be
 * exercised against small synthetic graphs without modifying canonical data.
 */
export function graphIntegrityErrors(nodes, edges) {
  const errors = [];
  const nodeIds = new Set(nodes.map((node) => node.id));

  for (const node of nodes) {
    if (!Number.isInteger(node.level) || node.level < 0) {
      errors.push(`Node ${node.id || "(no id)"} has invalid level ${JSON.stringify(node.level)} (expected a non-negative integer)`);
    }
  }

  const incident = new Set();
  const signatures = new Map();
  for (const edge of edges) {
    incident.add(edge.source);
    incident.add(edge.target);

    const tag = edge.veraid || "(no veraid)";
    if (edge.source === edge.target) {
      errors.push(`Edge ${tag} is a self-loop on ${edge.source}`);
    }

    const signature = `${edge.source}\u0000${edge.target}\u0000${edge.relation}`;
    const previous = signatures.get(signature);
    if (previous) {
      errors.push(`Edge ${tag} duplicates ${previous}: ${edge.source} -> ${edge.target} (${edge.relation})`);
    } else {
      signatures.set(signature, tag);
    }
  }

  for (const id of nodeIds) {
    if (!incident.has(id)) errors.push(`Node ${id} is isolated (no incident relations)`);
  }

  // Only branch_of defines the directed hierarchy. Variant origins and
  // anastomoses intentionally add non-tree connections and must not be folded
  // into hierarchy cycle detection.
  const children = new Map();
  for (const edge of edges) {
    if (edge.relation !== "branch_of" || !nodeIds.has(edge.source) || !nodeIds.has(edge.target)) continue;
    const next = children.get(edge.source) || [];
    next.push(edge.target);
    children.set(edge.source, next);
  }

  const state = new Map();
  const stack = [];
  const visit = (id) => {
    state.set(id, 1);
    stack.push(id);
    for (const child of children.get(id) || []) {
      if (state.get(child) === 1) {
        const start = stack.indexOf(child);
        errors.push(`branch_of cycle: ${[...stack.slice(start), child].join(" -> ")}`);
      } else if (!state.has(child)) {
        visit(child);
      }
    }
    stack.pop();
    state.set(id, 2);
  };

  for (const id of nodeIds) if (!state.has(id)) visit(id);
  return errors;
}
