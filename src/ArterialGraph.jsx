import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import * as d3 from "d3";

// Data imports — the ontology lives in /ontology as standalone, citable JSON.
// The viewer is a thin presentation layer over that data. Regenerate the
// extension tables with:  node scripts/generate-extensions.mjs
import references from "../ontology/references.json";
import veraidMap from "../ontology/veraid-map.json";
import nodes from "../ontology/nodes.json";
import edges from "../ontology/edges.json";
import regions from "../ontology/regions.json";
import manifest from "../ontology/manifest.json";
import { buildIndex, search } from "./search.js";

const REFERENCES = references;
const VERAID_MAP = veraidMap;
// Keep the historical in-memory shape: ARTERY_DATA.nodes / ARTERY_DATA.links
const ARTERY_DATA = { nodes, links: edges };
const REGION_COLORS = regions.colors;
const REGION_LABELS = regions.labels;

const MONO = "'JetBrains Mono', monospace";

// Built once — the ontology is static for the lifetime of the page.
const SEARCH_INDEX = buildIndex({
  nodes,
  edges,
  veraidMap: VERAID_MAP,
  regionLabels: REGION_LABELS,
});

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const NODE_LEVEL = new Map(nodes.map((n) => [n.id, n.level]));

// ═══════════════════════════════════════
//  IDENTIFIER CHIP
// ═══════════════════════════════════════
// VeraLex has two citable namespaces — VERAID for concepts, VERAREL for
// relations. Both are rendered through this one component so the concept and
// relation panels cannot drift apart visually. `meta` carries the provenance
// note; `children` is for anything namespace-specific (e.g. the FMA line).
function IdChip({ id, meta, children }) {
  return (
    <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: MONO, marginBottom: 8, padding: "3px 7px", background: "#1a1830", borderRadius: 4 }}>
      <span style={{ color: "#f97316", fontWeight: 600 }}>{id}</span>
      {meta && <span style={{ color: "#64748b" }}> ({meta})</span>}
      {children}
    </div>
  );
}

// ═══════════════════════════════════════
//  COMPONENT
// ═══════════════════════════════════════
export default function ArterialGraph() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [dims, setDims] = useState({ w: 960, h: 700 });
  const [highlightRegions, setHighlightRegions] = useState(new Set(["aorta", "celiac", "sma", "ima"]));
  const [showAnastomoses, setShowAnastomoses] = useState(true);
  const [showVariants, setShowVariants] = useState(false);
  const [showRefsPanel, setShowRefsPanel] = useState(false);
  const [maxDepth, setMaxDepth] = useState(6);
  const simRef = useRef(null);

  // ── Search ──────────────────────────────────────────────────────────────
  // `focusTarget` is deliberately NOT a buildGraph dependency. buildGraph wipes
  // the SVG and restarts the force simulation; driving it from search would
  // re-lay-out the whole graph on every keystroke. Focus styling is applied
  // through a ref into the existing d3 selections instead.
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [focusTarget, setFocusTarget] = useState(null);
  const [revealNote, setRevealNote] = useState("");
  const searchInputRef = useRef(null);
  const applyFocusRef = useRef(null);
  const centerRafRef = useRef(null);

  const results = useMemo(
    () => (query.trim().length >= 2 ? search(SEARCH_INDEX, query, 12) : []),
    [query]
  );

  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setDims({ w: e.contentRect.width, h: Math.max(e.contentRect.height, 600) });
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const buildGraph = useCallback(() => {
    if (!svgRef.current) return;
    const { w, h } = dims;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    let nodes = ARTERY_DATA.nodes.filter((d) => d.level <= maxDepth).map((d) => ({ ...d }));
    const nodeIds = new Set(nodes.map((n) => n.id));
    let links = ARTERY_DATA.links.filter((l) => nodeIds.has(l.source) && nodeIds.has(l.target)).map((d) => ({ ...d }));
    if (!showAnastomoses) links = links.filter((l) => l.relation !== "anastomosis");
    if (!showVariants) links = links.filter((l) => l.relation !== "variant");

    // Drop any node left with no visible edges after toggling (e.g. the arc of
    // Riolan, which exists only as a variant collateral) so it doesn't float
    // in the graph when the relation that connects it is hidden.
    const connectedIds = new Set();
    links.forEach((l) => { connectedIds.add(l.source); connectedIds.add(l.target); });
    nodes = nodes.filter((n) => n.level === 0 || connectedIds.has(n.id));

    // SVG defs
    const defs = svg.append("defs");
    defs.append("marker").attr("id", "arr").attr("viewBox", "0 -5 10 10").attr("refX", 22).attr("refY", 0).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,-4L8,0L0,4").attr("fill", "#94a3b8");
    defs.append("marker").attr("id", "arr-an").attr("viewBox", "0 -5 10 10").attr("refX", 22).attr("refY", 0).attr("markerWidth", 5).attr("markerHeight", 5).attr("orient", "auto").append("path").attr("d", "M0,-3L6,0L0,3").attr("fill", "#6ee7b7");
    defs.append("marker").attr("id", "arr-var").attr("viewBox", "0 -5 10 10").attr("refX", 22).attr("refY", 0).attr("markerWidth", 5).attr("markerHeight", 5).attr("orient", "auto").append("path").attr("d", "M0,-3L6,0L0,3").attr("fill", "#fbbf24");
    const radGrad = defs.append("radialGradient").attr("id", "bgGrad").attr("cx", "50%").attr("cy", "45%").attr("r", "60%");
    radGrad.append("stop").attr("offset", "0%").attr("stop-color", "#1e1b2e");
    radGrad.append("stop").attr("offset", "100%").attr("stop-color", "#0c0a14");
    svg.append("rect").attr("width", w).attr("height", h).attr("fill", "url(#bgGrad)");

    const g = svg.append("g");
    const zoom = d3.zoom().scaleExtent([0.2, 5]).on("zoom", (event) => g.attr("transform", event.transform));
    svg.call(zoom);

    const maxLevel = d3.max(nodes, (d) => d.level) || 6;
    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d) => d.id)
        .distance((d) => d.relation === "anastomosis" ? 130 : d.relation === "variant" ? 110 : d.source.level === 0 ? 90 : 50)
        .strength((d) => d.relation === "anastomosis" ? 0.07 : d.relation === "variant" ? 0.04 : 0.7))
      .force("charge", d3.forceManyBody().strength(-380))
      .force("center", d3.forceCenter(w / 2, h / 2))
      .force("collision", d3.forceCollide().radius(28))
      .force("radial", d3.forceRadial((d) => (d.level / maxLevel) * Math.min(w, h) * 0.52, w / 2, h / 2).strength(0.2))
      .force("x", d3.forceX(w / 2).strength(0.015))
      .force("y", d3.forceY(h / 2).strength(0.08));
    simRef.current = sim;

    // ── Shared region-relevance helpers (used by hover, highlight, and hit-area) ──
    const isPrimaryRelevant = (d) => d && (highlightRegions.has(d.region) || (d.alsoRegions && d.alsoRegions.some((r) => highlightRegions.has(r))));

    // When variants are visible and a region is highlighted, identify:
    // 1. variantBridgeLinks: the specific variant edges that connect INTO or OUT OF the highlighted region
    // 2. variantConnectedIds: the nodes at the other end of those bridges (so their labels are undimmed)
    // This prevents unrelated edges from those upstream nodes from also lighting up.
    const variantBridgeLinks = new Set();
    const variantConnectedIds = new Set();
    if (highlightRegions.size > 0 && showVariants) {
      links.forEach((l) => {
        if (l.relation !== "variant") return;
        const src = typeof l.source === "object" ? l.source : nodes.find((n) => n.id === l.source);
        const tgt = typeof l.target === "object" ? l.target : nodes.find((n) => n.id === l.target);
        // Only bridge when the TARGET is in the highlighted region — this shows
        // variant *origins* (upstream sources) flowing INTO a highlighted region,
        // but prevents highlighted upstream nodes from pulling in unrelated targets.
        if (isPrimaryRelevant(tgt) && !isPrimaryRelevant(src)) {
          variantBridgeLinks.add(l);
          variantConnectedIds.add(typeof l.source === "object" ? l.source.id : l.source);
        }
      });
    }

    // A node is undimmed if it's in the highlighted region OR is the far endpoint of a variant bridge
    const isNodeRelevant = (d) => isPrimaryRelevant(d) || variantConnectedIds.has(d.id);

    // A LINK is relevant only if:
    //   - at least one endpoint is PRIMARILY relevant (in the highlighted region), OR
    //   - the link itself is a variant bridge link
    // This ensures that unrelated edges touching variant-connected upstream nodes stay dimmed.
    const isLinkRelevant = (d) => {
      if (variantBridgeLinks.has(d)) return true;
      const src = typeof d.source === "object" ? d.source : nodes.find((n) => n.id === d.source);
      const tgt = typeof d.target === "object" ? d.target : nodes.find((n) => n.id === d.target);
      return isPrimaryRelevant(src) || isPrimaryRelevant(tgt);
    };

    // ── Compute parallel-edge offsets ──
    // For each pair of nodes, count how many links exist and assign each
    // a curvature offset so they fan out and don't overlap.
    const pairKey = (s, t) => [s, t].sort().join("||");
    const pairCounts = {};
    const pairIndex = {};
    links.forEach((l) => {
      const sid = typeof l.source === "object" ? l.source.id : l.source;
      const tid = typeof l.target === "object" ? l.target.id : l.target;
      const k = pairKey(sid, tid);
      if (!pairCounts[k]) pairCounts[k] = 0;
      pairCounts[k]++;
      // Store this link's index among its siblings
      l._pairKey = k;
      l._pairIdx = pairCounts[k] - 1;
    });
    // Assign a signed curvature multiplier: 0 for single links, fanned for multiples
    links.forEach((l) => {
      const n = pairCounts[l._pairKey];
      if (n === 1) { l._curve = 0; return; }
      // Spread from -(n-1)/2 to +(n-1)/2
      const spread = 28; // pixels of offset per step
      l._curve = (l._pairIdx - (n - 1) / 2) * spread;
    });

    // Helper: compute curved path + midpoint for a link
    const curvedPath = (d) => {
      const sx = d.source.x, sy = d.source.y, tx = d.target.x, ty = d.target.y;
      if (d._curve === 0) return { path: `M${sx},${sy}L${tx},${ty}`, mx: (sx+tx)/2, my: (sy+ty)/2 };
      const dx = tx - sx, dy = ty - sy;
      const len = Math.sqrt(dx*dx + dy*dy) || 1;
      // Unit normal perpendicular to the line
      const nx = -dy / len, ny = dx / len;
      // Control point offset by curvature
      const cx = (sx + tx) / 2 + nx * d._curve;
      const cy = (sy + ty) / 2 + ny * d._curve;
      // Quadratic bezier midpoint is at t=0.5: B(0.5) = 0.25*S + 0.5*C + 0.25*T
      const mx = 0.25 * sx + 0.5 * cx + 0.25 * tx;
      const my = 0.25 * sy + 0.5 * cy + 0.25 * ty;
      return { path: `M${sx},${sy}Q${cx},${cy},${tx},${ty}`, mx, my };
    };

    // Links — curved paths
    const link = g.append("g").selectAll("path").data(links).join("path")
      .attr("fill", "none")
      .attr("stroke", (d) => d.relation === "anastomosis" ? "#6ee7b7" : d.relation === "variant" ? "#fbbf24" : "#475569")
      .attr("stroke-width", (d) => d.relation === "variant" ? 1.3 : d.relation === "anastomosis" ? 1.2 : 1.6)
      .attr("stroke-dasharray", (d) => d.relation === "anastomosis" ? "5,4" : d.relation === "variant" ? "4,3" : "none")
      .attr("marker-end", (d) => d.relation === "anastomosis" ? "url(#arr-an)" : d.relation === "variant" ? "url(#arr-var)" : "url(#arr)")
      .attr("opacity", (d) => d.relation === "variant" ? 0.75 : 0.6);

    // Invisible wide hit-area paths for variant and anastomosis edges (easier to click/hover)
    const interactiveEdges = links.filter((d) => d.relation === "variant" || d.relation === "anastomosis");
    const linkHit = g.append("g").selectAll("path").data(interactiveEdges).join("path")
      .attr("fill", "none")
      .attr("stroke", "transparent")
      .attr("stroke-width", 14)
      .style("cursor", "pointer")
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelected(null);
        setSelectedEdge(d);
      })
      .on("mouseenter", function(event, d) {
        // Don't brighten if region filtering is active and this edge is outside the filter
        if (highlightRegions.size > 0 && !isLinkRelevant(d)) return;
        link.filter((l) => l === d).attr("stroke-width", 3).attr("opacity", 1);
      })
      .on("mouseleave", function(event, d) {
        // Restore to either dimmed or base-dimmed depending on region filter
        if (highlightRegions.size > 0) {
          link.filter((l) => l === d)
            .attr("stroke-width", d.relation === "variant" ? 1.3 : 1.2)
            .attr("opacity", isLinkRelevant(d) ? 0.8 : 0.04);
        } else {
          link.filter((l) => l === d)
            .attr("stroke-width", d.relation === "variant" ? 1.3 : 1.2)
            .attr("opacity", 0.10);
        }
      });

    // Link labels — with background halo for readability
    const labelData = links.filter((d) => d.label || (d.relation === "variant" && d.prevalenceRange));

    // Background rects (drawn first, behind text)
    const linkLabelBg = g.append("g").selectAll("rect").data(labelData).join("rect")
      .attr("fill", "#0c0a14").attr("rx", 3).attr("ry", 3).attr("opacity", 0.85);

    const linkLabel = g.append("g").selectAll("text").data(labelData).join("text")
      .text((d) => {
        if (d.prevalenceRange) return d.prevalenceRange;
        return d.label || "";
      })
      .attr("fill", (d) => d.relation === "variant" ? "#fbbf24" : "#6ee7b7")
      .attr("font-size", 9)
      .attr("font-weight", (d) => d.relation === "variant" ? 600 : 400)
      .attr("font-family", MONO)
      .attr("text-anchor", "middle").attr("opacity", 0.85).attr("dy", 3);

    // Nodes
    const getR = (d) => d.level === 0 ? 16 : d.level === 1 ? 12 : d.level === 2 ? 9 : d.level <= 4 ? 7 : 5;
    const nodeG = g.append("g").selectAll("g").data(nodes).join("g").style("cursor", "pointer")
      .call(d3.drag()
        .on("start", (event, d) => { if (!event.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
        .on("end", (event, d) => { if (!event.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));

    nodeG.append("circle").attr("r", getR)
      .attr("fill", (d) => REGION_COLORS[d.region] || "#64748b")
      .attr("stroke", (d) => { const c = d3.color(REGION_COLORS[d.region] || "#64748b"); return c ? c.brighter(1.5).toString() : "#94a3b8"; })
      .attr("stroke-width", 1.5).attr("opacity", 0.9);
    nodeG.append("circle").attr("r", (d) => getR(d) + 5).attr("fill", "none")
      .attr("stroke", (d) => REGION_COLORS[d.region] || "#64748b").attr("stroke-width", 0.4).attr("opacity", 0.2);
    nodeG.append("text").text((d) => d.name).attr("dx", (d) => getR(d) + 4).attr("dy", 3)
      .attr("fill", "#e2e8f0").attr("font-size", (d) => d.level === 0 ? 13 : d.level <= 2 ? 10.5 : d.level <= 4 ? 9 : 8)
      .attr("font-family", "'Inter', 'Segoe UI', system-ui, sans-serif")
      .attr("font-weight", (d) => d.level <= 1 ? 600 : 400);

    nodeG.on("click", (event, d) => { event.stopPropagation(); setSelectedEdge(null); setSelected(d); });
    svg.on("click", () => { setSelected(null); setSelectedEdge(null); });

    sim.on("tick", () => {
      link.attr("d", (d) => curvedPath(d).path);
      linkHit.attr("d", (d) => curvedPath(d).path);

      linkLabel.each(function(d) {
        const { mx, my } = curvedPath(d);
        d3.select(this).attr("x", mx).attr("y", my);
      });

      // Size background rects to fit their paired text
      linkLabelBg.each(function(d, i) {
        const { mx, my } = curvedPath(d);
        const textNode = linkLabel.nodes()[i];
        if (textNode) {
          const bbox = textNode.getBBox();
          d3.select(this)
            .attr("x", bbox.x - 3)
            .attr("y", bbox.y - 1)
            .attr("width", bbox.width + 6)
            .attr("height", bbox.height + 2);
        }
      });

      nodeG.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    // ── Centering ──────────────────────────────────────────────────────────
    // Driven by requestAnimationFrame rather than the simulation's tick handler.
    // The simulation stops ticking once it settles, so a tick-driven pan simply
    // never runs for a second selection that doesn't rebuild the graph. This
    // polls instead: it centers as soon as the layout is settled, and gives up
    // waiting after ~1.2s so a still-moving graph pans anyway.
    const centerOn = (getPoint) => {
      if (centerRafRef.current) cancelAnimationFrame(centerRafRef.current);
      const duration = prefersReducedMotion() ? 0 : 420;
      let frames = 0;
      const step = () => {
        const pt = getPoint();
        const ready = pt && Number.isFinite(pt.x) && Number.isFinite(pt.y);
        const settled = !simRef.current || simRef.current.alpha() < 0.09;
        if (ready && (settled || frames > 70)) {
          centerRafRef.current = null;
          const k = 1.4;
          const t = d3.zoomIdentity.translate(w / 2 - pt.x * k, h / 2 - pt.y * k).scale(k);
          svg.transition().duration(duration).call(zoom.transform, t);
          return;
        }
        if (++frames > 100) { centerRafRef.current = null; return; }
        centerRafRef.current = requestAnimationFrame(step);
      };
      centerRafRef.current = requestAnimationFrame(step);
    };

    // Always apply highlighting — when no regions are selected, everything is dimmed.
    // Select region tabs to illuminate specific vascular territories.
    {
      const anySelected = highlightRegions.size > 0;
      nodeG.attr("opacity", (d) => anySelected && isNodeRelevant(d) ? 1 : anySelected ? 0.12 : 0.18);
      link.attr("opacity", (d) => anySelected && isLinkRelevant(d) ? 0.8 : anySelected ? 0.04 : 0.10);
      linkLabel.attr("opacity", (d) => anySelected && isLinkRelevant(d) ? 0.85 : anySelected ? 0.06 : 0.12);
      linkLabelBg.attr("opacity", (d) => anySelected && isLinkRelevant(d) ? 0.85 : anySelected ? 0.06 : 0.12);
      linkHit.style("pointer-events", (d) => anySelected ? (isLinkRelevant(d) ? "auto" : "none") : "auto");
    }

    // ── Focus a search result ──────────────────────────────────────────────
    // Mutates attributes on the selections built above; never rebuilds. Returns
    // false when the target isn't in the current graph, so the caller can tell
    // the difference between "focused" and "still filtered out".
    applyFocusRef.current = (target) => {
      // Interrupt any pulse still running from a previous selection, otherwise
      // its queued transitions overwrite the new focus and the second click
      // looks like it did nothing.
      g.selectAll("circle.focus-ring").interrupt().remove();
      link.interrupt().attr("stroke-width", (d) => d.relation === "variant" ? 1.3 : d.relation === "anastomosis" ? 1.2 : 1.6);
      if (centerRafRef.current) { cancelAnimationFrame(centerRafRef.current); centerRafRef.current = null; }
      if (!target) return true;
      const reduced = prefersReducedMotion();

      if (target.kind === "concept") {
        const hit = nodeG.filter((d) => d.id === target.nodeId);
        if (hit.empty()) return false;
        hit.raise().attr("opacity", 1);
        const ring = hit.append("circle")
          .attr("class", "focus-ring")
          .attr("r", (d) => getR(d) + 6)
          .attr("fill", "none")
          .attr("stroke", "#f97316")
          .attr("stroke-width", 2)
          .attr("opacity", 0.95);
        if (!reduced) {
          const pulse = (sel, n) => {
            if (n === 0) return;
            sel.transition().duration(520).attr("r", (d) => getR(d) + 16).attr("opacity", 0.15)
               .transition().duration(0).attr("r", (d) => getR(d) + 6).attr("opacity", 0.95)
               .on("end", function () { pulse(d3.select(this), n - 1); });
          };
          pulse(ring, 3);
        }
        centerOn(() => hit.datum());
        return true;
      }

      const hit = link.filter((d) => d.veraid === target.veraid);
      if (hit.empty()) return false;
      hit.raise().attr("opacity", 1).attr("stroke-width", 4);
      if (!reduced) {
        const pulse = (sel, n) => {
          if (n === 0) return;
          sel.transition().duration(480).attr("stroke-width", 1.5)
             .transition().duration(480).attr("stroke-width", 4)
             .on("end", function () { pulse(d3.select(this), n - 1); });
        };
        pulse(hit, 3);
      }
      centerOn(() => {
        const d = hit.datum();
        if (!d || typeof d.source !== "object" || typeof d.target !== "object") return null;
        return { x: (d.source.x + d.target.x) / 2, y: (d.source.y + d.target.y) / 2 };
      });
      return true;
    };
  }, [dims, highlightRegions, showAnastomoses, showVariants, maxDepth]);

  useEffect(() => {
    buildGraph();
    return () => {
      if (simRef.current) simRef.current.stop();
      if (centerRafRef.current) cancelAnimationFrame(centerRafRef.current);
    };
  }, [buildGraph]);

  // Re-apply focus after any rebuild (depth/toggle/region changes all rebuild).
  useEffect(() => {
    if (applyFocusRef.current) applyFocusRef.current(focusTarget);
  }, [buildGraph, focusTarget]);

  // ── Is this result currently on screen? ─────────────────────────────────
  const entryRegions = (entry) =>
    entry.kind === "concept"
      ? [entry.region, ...(entry.node.alsoRegions || [])]
      : entry.regions;

  const isEntryVisible = (entry) => {
    if (entry.level > maxDepth) return false;
    if (entry.kind === "relation") {
      if (entry.relation === "variant" && !showVariants) return false;
      if (entry.relation === "anastomosis" && !showAnastomoses) return false;
    } else {
      // Mirrors buildGraph's connected-only filter: a node with no drawn edge is
      // removed from the graph, not just dimmed.
      const incident = ARTERY_DATA.links.filter((l) =>
        (l.source === entry.nodeId || l.target === entry.nodeId) &&
        (NODE_LEVEL.get(l.source) ?? 0) <= maxDepth &&
        (NODE_LEVEL.get(l.target) ?? 0) <= maxDepth);
      const anyDrawn = incident.some((l) =>
        (l.relation !== "variant" || showVariants) &&
        (l.relation !== "anastomosis" || showAnastomoses));
      if (entry.level !== 0 && !anyDrawn) return false;
    }
    return entryRegions(entry).some((r) => highlightRegions.has(r));
  };

  // ── Reveal whatever is hiding it ────────────────────────────────────────
  // Search spans the whole ontology, so a result can be filtered out three
  // ways: below the depth cut, behind a relation toggle, or outside the region
  // highlight. Selecting a result relaxes exactly the controls in the way and
  // reports what it changed, rather than appearing to do nothing.
  const revealEntry = (entry) => {
    const changed = [];
    const effDepth = Math.max(maxDepth, entry.level);
    if (entry.level > maxDepth) {
      setMaxDepth(entry.level);
      changed.push(`depth ${entry.level}`);
    }

    let wantVariants = showVariants;
    let wantAnastomoses = showAnastomoses;

    if (entry.kind === "relation") {
      if (entry.relation === "variant") wantVariants = true;
      if (entry.relation === "anastomosis") wantAnastomoses = true;
    } else {
      // A concept is not merely dimmed when its relations are hidden — buildGraph
      // drops any node left with no visible edge, so the node is absent from the
      // graph entirely. The arc of Riolan is the clearest case: it hangs off two
      // variant edges and nothing else, so with Variants off there is nothing to
      // focus and the click appears to do nothing.
      const incident = ARTERY_DATA.links.filter((l) =>
        (l.source === entry.nodeId || l.target === entry.nodeId) &&
        (NODE_LEVEL.get(l.source) ?? 0) <= effDepth &&
        (NODE_LEVEL.get(l.target) ?? 0) <= effDepth);
      const anyDrawn = incident.some((l) =>
        (l.relation !== "variant" || wantVariants) &&
        (l.relation !== "anastomosis" || wantAnastomoses));
      if (!anyDrawn && incident.length > 0) {
        if (incident.some((l) => l.relation === "variant")) wantVariants = true;
        if (incident.some((l) => l.relation === "anastomosis")) wantAnastomoses = true;
      }
    }

    if (wantVariants && !showVariants) { setShowVariants(true); changed.push("variants on"); }
    if (wantAnastomoses && !showAnastomoses) { setShowAnastomoses(true); changed.push("anastomoses on"); }

    const regionsNeeded = entryRegions(entry);
    if (!regionsNeeded.some((r) => highlightRegions.has(r))) {
      const add = regionsNeeded[0];
      if (add) {
        setHighlightRegions((prev) => new Set([...prev, add]));
        changed.push(REGION_LABELS[add] || add);
      }
    }
    return changed;
  };

  const selectEntry = (entry) => {
    if (!entry) return;
    const changed = revealEntry(entry);
    setRevealNote(changed.length ? `Revealed — ${changed.join(" · ")}` : "");
    setShowRefsPanel(false);
    if (entry.kind === "concept") {
      setSelectedEdge(null);
      setSelected(entry.node);
      setFocusTarget({ kind: "concept", nodeId: entry.nodeId });
    } else {
      setSelected(null);
      setSelectedEdge(entry.edge);
      setFocusTarget({ kind: "relation", veraid: entry.id });
    }
    setSearchOpen(false);
    searchInputRef.current?.blur();
  };

  useEffect(() => {
    if (!revealNote) return;
    const t = setTimeout(() => setRevealNote(""), 4000);
    return () => clearTimeout(t);
  }, [revealNote]);

  // Cmd/Ctrl-K focuses search; Escape closes it.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onSearchKeyDown = (e) => {
    if (!searchOpen || results.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx((i) => (i + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); selectEntry(results[activeIdx]); }
  };

  const getConnections = (nodeId) => {
    return ARTERY_DATA.links
      .filter((l) => (l.source === nodeId || l.target === nodeId) &&
        (l.relation !== "variant" || showVariants) &&
        (l.relation !== "anastomosis" || showAnastomoses))
      .map((l) => {
        const otherId = l.source === nodeId ? l.target : l.source;
        const other = ARTERY_DATA.nodes.find((n) => n.id === otherId);
        const dir = l.source === nodeId ? "→" : "←";
        return { name: other?.name, otherId: other?.id, veraid: l.veraid, dir, relation: l.relation, label: l.label, variantName: l.variantName, prevalenceRange: l.prevalenceRange, classifications: l.classifications, refs: l.refs, desc: l.desc };
      });
  };

  const DEPTH_LABELS = ["Aorta", "Main trunks", "Lobar / Divisional", "Sectoral / Segmental", "Sub-segmental", "Interlobar", "Intraparenchymal"];
  const visibleNodes = ARTERY_DATA.nodes.filter((d) => d.level <= maxDepth);
  const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));
  const linkCount = ARTERY_DATA.links.filter((l) =>
    visibleNodeIds.has(l.source) && visibleNodeIds.has(l.target) &&
    (l.relation !== "variant" || showVariants) && (l.relation !== "anastomosis" || showAnastomoses)).length;
  const allRegionKeys = Object.keys(REGION_LABELS);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0c0a14", fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", color: "#e2e8f0", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "10px 16px", borderBottom: "1px solid #1e1b3a", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, background: "linear-gradient(180deg, #13111f 0%, #0c0a14 100%)" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", background: "linear-gradient(135deg, #f87171, #fb923c, #facc15)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Vascular Evidence-based Reference Anatomy: VeraLex Arterial Ontology — Abdomen & Pelvis
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 10, color: "#64748b" }}>
            {visibleNodes.length} of {ARTERY_DATA.nodes.length} entities · {linkCount} relations · Depth: {maxDepth} ({DEPTH_LABELS[maxDepth] || "All"})
          </p>
          <p style={{ margin: "1px 0 0", fontSize: 9, color: "#475569" }}>
            {manifest.version} · {manifest.coverage} · additional body regions planned · extends RadLex (not affiliated with RSNA)
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <input
              ref={searchInputRef}
              value={query}
              placeholder="Search  ⌘K"
              onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
              onKeyDown={onSearchKeyDown}
              role="combobox"
              aria-expanded={searchOpen && results.length > 0}
              aria-label="Search concepts and relations"
              style={{ width: 190, padding: "4px 8px", borderRadius: 4, border: `1px solid ${searchOpen ? "#f97316" : "#334155"}`, background: "#16142a", color: "#e2e8f0", fontSize: 11, outline: "none", fontFamily: "inherit" }}
            />
            {query && (
              <button
                onClick={() => { setQuery(""); setSearchOpen(false); setFocusTarget(null); }}
                aria-label="Clear search"
                style={{ position: "absolute", right: 4, top: 3, background: "none", border: "none", color: "#64748b", fontSize: 14, cursor: "pointer", lineHeight: 1 }}
              >×</button>
            )}

            {searchOpen && query.trim().length >= 2 && (
              <div style={{ position: "absolute", top: 30, left: 0, width: 330, maxHeight: 380, overflowY: "auto", background: "#13111f", border: "1px solid #2d2b42", borderRadius: 6, boxShadow: "0 12px 32px rgba(0,0,0,0.55)", zIndex: 50, padding: 4 }}>
                {results.length === 0 && (
                  <div style={{ padding: "10px 8px", fontSize: 11, color: "#64748b" }}>
                    No concept or relation matches “{query}”.
                  </div>
                )}
                {["concept", "relation"].map((kind) => {
                  const group = results.filter((r) => r.kind === kind);
                  if (group.length === 0) return null;
                  return (
                    <div key={kind} style={{ marginBottom: 2 }}>
                      <div style={{ padding: "4px 8px 2px", fontSize: 9, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {kind === "concept" ? "Concepts" : "Relations"} · {group.length}
                      </div>
                      {group.map((entry) => {
                        const idx = results.indexOf(entry);
                        const isActive = idx === activeIdx;
                        const visible = isEntryVisible(entry);
                        const accent = entry.kind === "concept"
                          ? (REGION_COLORS[entry.region] || "#64748b")
                          : entry.relation === "variant" ? "#fbbf24" : entry.relation === "anastomosis" ? "#6ee7b7" : "#64748b";
                        return (
                          <div
                            key={entry.key}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onMouseDown={(e) => { e.preventDefault(); selectEntry(entry); }}
                            style={{ padding: "5px 8px", borderRadius: 4, cursor: "pointer", background: isActive ? "#1e1b3a" : "transparent", borderLeft: `3px solid ${accent}` }}
                          >
                            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                              <span style={{ flex: 1, fontSize: 11, color: "#e2e8f0", fontWeight: 500 }}>{entry.label}</span>
                              <span style={{ fontSize: 9, color: "#94a3b8", fontFamily: MONO }}>{entry.id}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 1 }}>
                              <span style={{ flex: 1, fontSize: 9, color: "#64748b" }}>{entry.sublabel}</span>
                              {!visible && (
                                <span style={{ fontSize: 8, color: "#f97316", border: "1px solid #f9731655", borderRadius: 3, padding: "0 4px", whiteSpace: "nowrap" }}>
                                  hidden — will reveal
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
                <div style={{ padding: "5px 8px 3px", fontSize: 9, color: "#475569", borderTop: "1px solid #1e1b3a", marginTop: 2 }}>
                  ↑↓ to move · ↵ to open · esc to close
                </div>
              </div>
            )}
          </div>

          {/* Depth slider */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 10, color: "#94a3b8", whiteSpace: "nowrap" }}>Depth</span>
            <input type="range" min={0} max={6} value={maxDepth} onChange={(e) => setMaxDepth(Number(e.target.value))}
              style={{ width: 80, accentColor: "#f97316", cursor: "pointer" }} />
            <span style={{ fontSize: 10, color: "#f97316", fontFamily: MONO, minWidth: 12, textAlign: "center" }}>{maxDepth}</span>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#6ee7b7", cursor: "pointer" }}>
            <input type="checkbox" checked={showAnastomoses} onChange={(e) => setShowAnastomoses(e.target.checked)} style={{ accentColor: "#6ee7b7" }} /> Anastomoses
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#fbbf24", cursor: "pointer" }}>
            <input type="checkbox" checked={showVariants} onChange={(e) => setShowVariants(e.target.checked)} style={{ accentColor: "#fbbf24" }} /> Variants
          </label>
          <button onClick={() => setShowRefsPanel(!showRefsPanel)} style={{ padding: "3px 10px", borderRadius: 4, border: "1px solid #334155", background: showRefsPanel ? "#1e293b" : "transparent", color: "#94a3b8", fontSize: 11, cursor: "pointer" }}>
            {showRefsPanel ? "Close Refs" : "References"}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "6px 16px", borderBottom: "1px solid #1e1b3a", alignItems: "center" }}>
        {/* Select All / Clear All */}
        <button onClick={() => {
          setHighlightRegions((prev) => prev.size > 0 ? new Set() : new Set(allRegionKeys));
        }}
          style={{ padding: "2px 8px", borderRadius: 16, border: "1px solid #334155", background: highlightRegions.size > 0 ? "#1e293b" : "#16142a", color: "#94a3b8", fontSize: 10, fontWeight: 600, cursor: "pointer", marginRight: 4, transition: "all 0.15s" }}>
          {highlightRegions.size > 0 ? "Clear all" : "Select all"}
        </button>
        {Object.entries(REGION_LABELS).map(([key, label]) => {
          const isActive = highlightRegions.has(key);
          return (
          <button key={key} onClick={() => {
            setHighlightRegions((prev) => {
              const next = new Set(prev);
              if (next.has(key)) next.delete(key); else next.add(key);
              return next;
            });
          }}
            style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 16, border: isActive ? `1px solid ${REGION_COLORS[key]}` : "1px solid #2d2b42", background: isActive ? `${REGION_COLORS[key]}22` : "#16142a", color: REGION_COLORS[key], fontSize: 10, fontWeight: 500, cursor: "pointer", transition: "all 0.15s" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: REGION_COLORS[key], display: "inline-block" }} />
            {label}
          </button>
          );
        })}
        <span style={{ marginLeft: 8, fontSize: 9, color: "#475569" }}>
          <span style={{ color: "#475569" }}>━━</span> branch
          <span style={{ color: "#6ee7b7", marginLeft: 6 }}>╌╌</span> anastomosis
          <span style={{ color: "#fbbf24", marginLeft: 6 }}>╌╌</span> variant
        </span>
      </div>

      {/* Main area */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <div ref={containerRef} style={{ flex: 1, overflow: "hidden", minWidth: 0, position: "relative" }}>
          <svg ref={svgRef} width={dims.w} height={dims.h} />
          {revealNote && (
            <div style={{ position: "absolute", left: 14, bottom: 14, padding: "5px 10px", background: "#1a1830", border: "1px solid #f9731644", borderRadius: 5, fontSize: 10, color: "#fbbf24", pointerEvents: "none" }}>
              {revealNote}
            </div>
          )}
        </div>

        {/* References Panel */}
        {showRefsPanel && (
          <div style={{ width: 310, borderLeft: "1px solid #1e1b3a", padding: 14, overflowY: "auto", background: "#13111f" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>Literature References</h2>
              <button onClick={() => setShowRefsPanel(false)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <p style={{ fontSize: 10, color: "#64748b", marginBottom: 12, lineHeight: 1.4 }}>
              Every concept and relation is referenced. Variant origins cite primary
              prevalence studies; where no single study applies, a standard atlas
              (Uflacker's Atlas of Vascular Anatomy; Netter for major vessels) is cited.
            </p>
            {Object.entries(REFERENCES).map(([key, ref]) => (
              <div key={key} style={{ marginBottom: 10, padding: "8px 10px", background: "#1a1830", borderRadius: 6, fontSize: 10, lineHeight: 1.5 }}>
                <div style={{ color: "#fbbf24", fontWeight: 600, fontFamily: MONO, marginBottom: 3 }}>[{key}]</div>
                <div style={{ color: "#cbd5e1" }}>{ref.full}</div>
                {(ref.doi || ref.url || ref.isbn) && <div style={{ marginTop: 2 }}><a href={ref.doi ? `https://doi.org/${ref.doi}` : ref.url ? ref.url : `https://search.worldcat.org/isbn/${ref.isbn}`} target="_blank" rel="noopener noreferrer" style={{ color: "#64748b", fontSize: 10, textDecoration: "underline", textDecorationColor: "#334155" }}>{ref.doi ? `DOI: ${ref.doi}` : ref.isbn ? `ISBN: ${ref.isbn}` : "Source ↗"}</a></div>}
              </div>
            ))}
          </div>
        )}

        {/* Node detail panel */}
        {selected && !showRefsPanel && (
          <div style={{ width: 310, borderLeft: "1px solid #1e1b3a", padding: 14, overflowY: "auto", background: "#13111f" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
              <div>
                <span style={{ display: "inline-block", padding: "2px 7px", borderRadius: 4, background: `${(REGION_COLORS[selected.region] || "#64748b")}33`, color: REGION_COLORS[selected.region] || "#94a3b8", fontSize: 9, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {REGION_LABELS[selected.region] || selected.region}
                </span>
                <h2 style={{ margin: "4px 0 0", fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>{selected.name}</h2>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 18, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>

            <IdChip
              id={VERAID_MAP[selected.id] || selected.id}
              meta={selected.id.startsWith("RID") ? `${selected.id} · RadLex` : "VeraLex extended"}
            >
              {selected.fmaName && (
                <div style={{ marginTop: 3, color: "#7dd3fc" }}>
                  {selected.fmaid ? (
                    <a href={`https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http://purl.org/sig/ont/fma/fma${selected.fmaid.replace(/^FMA:/, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "#7dd3fc", textDecoration: "underline", textDecorationColor: "#334155" }}>
                      {selected.fmaid}
                    </a>
                  ) : (
                    <span style={{ color: "#64748b" }}>FMA: ID pending</span>
                  )}
                  <span style={{ color: "#64748b" }}> · {selected.fmaName}</span>
                </div>
              )}
            </IdChip>

            <p style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.5, margin: "0 0 10px" }}>{selected.desc}</p>

            {/* Node-level references (for segmental anatomy citations) */}
            {selected.refs && selected.refs.length > 0 && (
              <div style={{ fontSize: 9, color: "#64748b", marginBottom: 10, lineHeight: 1.5 }}>
                <span style={{ color: "#94a3b8", fontWeight: 600 }}>Refs: </span>
                {selected.refs.map((r, ri) => {
                  const ref = REFERENCES[r];
                  const label = ref?.short || r;
                  const href = ref?.doi ? `https://doi.org/${ref.doi}` : ref?.url ? ref.url : ref?.isbn ? `https://search.worldcat.org/isbn/${ref.isbn}` : "";
                  return (
                    <span key={ri}>
                      {ri > 0 && "; "}
                      {href ? <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "#94a3b8", textDecoration: "underline", textDecorationColor: "#334155", cursor: "pointer" }}>{label}</a> : label}
                    </span>
                  );
                })}
              </div>
            )}

            <h3 style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Connections</h3>
            {(() => {
              const conns = getConnections(selected.id);
              const groups = [
                { key: "parent",  title: "Arises from",      hint: "parent",              accent: "#38bdf8", items: conns.filter((c) => c.relation === "branch_of" && c.dir === "\u2190") },
                { key: "child",   title: "Branches",         hint: "children",            accent: "#fb923c", items: conns.filter((c) => c.relation === "branch_of" && c.dir === "\u2192") },
                { key: "vorigin", title: "Variant origins",  hint: "alternative parent",  accent: "#fbbf24", items: conns.filter((c) => c.relation === "variant" && c.dir === "\u2190") },
                { key: "vbranch", title: "Variant branches", hint: "supplied variantly",  accent: "#fbbf24", items: conns.filter((c) => c.relation === "variant" && c.dir === "\u2192") },
                { key: "anast",   title: "Anastomoses",      hint: "collateral",          accent: "#6ee7b7", items: conns.filter((c) => c.relation === "anastomosis") },
              ].filter((g) => g.items.length > 0);

              if (groups.length === 0) return <div style={{ fontSize: 11, color: "#64748b" }}>No connections visible at this depth.</div>;

              const renderRefs = (refs) => (
                <div style={{ fontSize: 9, color: "#64748b", marginTop: 2 }}>
                  Sources: {refs.map((r, ri) => {
                    const ref = REFERENCES[r];
                    const label = ref?.short || r;
                    const href = ref?.doi ? `https://doi.org/${ref.doi}` : ref?.url ? ref.url : ref?.isbn ? `https://search.worldcat.org/isbn/${ref.isbn}` : "";
                    return (
                      <span key={ri}>
                        {ri > 0 && "; "}
                        {href ? <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "#94a3b8", textDecoration: "underline", textDecorationColor: "#334155", cursor: "pointer" }}>{label}</a> : label}
                      </span>
                    );
                  })}
                </div>
              );

              const renderRow = (c, i, accent) => {
                const isEnriched = c.relation === "variant" || c.relation === "anastomosis";
                return (
                  <div key={i} style={{ padding: "5px 8px", borderRadius: 4, background: "#1a1830", borderLeft: `3px solid ${accent}`, fontSize: 11 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: "#e2e8f0", flex: 1, fontWeight: isEnriched ? 600 : 500 }}>{c.name}</span>
                      <span style={{ fontSize: 9, color: "#64748b", fontFamily: MONO }}>{VERAID_MAP[c.otherId] || ""}</span>
                    </div>
                    {c.veraid && (
                      <div style={{ fontSize: 9, color: "#94a3b8", fontFamily: MONO, marginTop: 1 }}>{c.veraid}</div>
                    )}
                    {c.prevalenceRange && (
                      <div style={{ fontSize: 10, color: "#fde68a", marginTop: 2 }}>
                        Prevalence: <span style={{ color: "#fbbf24", fontWeight: 700 }}>{c.prevalenceRange}</span>
                      </div>
                    )}
                    {isEnriched && c.desc && <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 2, lineHeight: 1.4 }}>{c.desc}</div>}
                    {isEnriched && c.classifications && c.classifications.length > 0 && (
                      <div style={{ marginTop: 4 }}>
                        {c.classifications.map((cl, j) => (
                          <div key={j} style={{ fontSize: 10, color: "#cbd5e1", marginBottom: 3, paddingLeft: 8, borderLeft: `2px solid ${accent}44` }}>
                            <span style={{ color: accent, fontWeight: 600 }}>{cl.name}</span>
                            {cl.type && <span style={{ color: "#64748b", marginLeft: 4, fontSize: 9 }}>({cl.type})</span>}
                            {cl.desc && <div style={{ color: "#94a3b8", fontSize: 9 }}>{cl.desc}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                    {c.relation === "anastomosis" && c.label && <div style={{ marginTop: 2, fontSize: 9, color: "#6ee7b7" }}>{c.label}</div>}
                    {isEnriched && c.refs && c.refs.length > 0 && renderRefs(c.refs)}
                  </div>
                );
              };

              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {groups.map((g) => (
                    <div key={g.key}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 5 }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: g.accent, textTransform: "uppercase", letterSpacing: "0.05em" }}>{g.title}</span>
                        <span style={{ fontSize: 9, color: "#475569" }}>{g.hint} · {g.items.length}</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        {g.items.map((c, i) => renderRow(c, i, g.accent))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            <div style={{ marginTop: 14, padding: "7px 9px", background: "#1a1830", borderRadius: 6, fontSize: 9, color: "#64748b", lineHeight: 1.6 }}>
              <strong style={{ color: "#94a3b8" }}>Edge types</strong><br />
              <span style={{ color: "#f97316" }}>━</span> branch_of (standard anatomy){" "}
              <span style={{ color: "#6ee7b7" }}>╌</span> anastomosis (collateral){" "}
              <span style={{ color: "#fbbf24" }}>╌</span> variant (alternative origin)<br />
              <span style={{ color: "#38bdf8", fontWeight: 700 }}>←</span> upstream (parent){" "}
              <span style={{ color: "#fb923c", fontWeight: 700 }}>→</span> downstream (branch)<br />
              Variant edges connect to <em>existing</em> nodes — downstream branches are preserved.
            </div>
          </div>
        )}

        {/* Edge detail panel — shown when a variant or anastomosis edge is clicked */}
        {selectedEdge && !showRefsPanel && !selected && (() => {
          const srcNode = ARTERY_DATA.nodes.find((n) => n.id === (typeof selectedEdge.source === "object" ? selectedEdge.source.id : selectedEdge.source));
          const tgtNode = ARTERY_DATA.nodes.find((n) => n.id === (typeof selectedEdge.target === "object" ? selectedEdge.target.id : selectedEdge.target));
          const isVariant = selectedEdge.relation === "variant";
          const accentColor = isVariant ? "#fbbf24" : "#6ee7b7";
          return (
            <div style={{ width: 310, borderLeft: "1px solid #1e1b3a", padding: 14, overflowY: "auto", background: "#13111f" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 10 }}>
                <div>
                  <span style={{ display: "inline-block", padding: "2px 7px", borderRadius: 4, background: `${accentColor}22`, color: accentColor, fontSize: 9, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {isVariant ? "Variant Connection" : "Anastomosis"}
                  </span>
                  <h2 style={{ margin: "4px 0 0", fontSize: 14, fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3 }}>
                    {srcNode?.name} → {tgtNode?.name}
                  </h2>
                </div>
                <button onClick={() => setSelectedEdge(null)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 18, cursor: "pointer", lineHeight: 1 }}>×</button>
              </div>

              <IdChip
                id={selectedEdge.veraid || "—"}
                meta={`${selectedEdge.relation} · VeraLex relation`}
              />

              {selectedEdge.prevalenceRange && (
                <div style={{ display: "inline-block", padding: "4px 10px", borderRadius: 6, background: "#fbbf2418", marginBottom: 10, fontSize: 18, fontWeight: 700, color: "#fbbf24", fontFamily: MONO }}>
                  {selectedEdge.prevalenceRange}
                </div>
              )}

              {selectedEdge.desc && (
                <p style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.5, margin: "0 0 12px" }}>{selectedEdge.desc}</p>
              )}

              {selectedEdge.label && !isVariant && (
                <p style={{ fontSize: 12, color: "#6ee7b7", lineHeight: 1.5, margin: "0 0 12px" }}>{selectedEdge.label}</p>
              )}

              {/* Classifications */}
              {selectedEdge.classifications && selectedEdge.classifications.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>
                    Classifications ({selectedEdge.classifications.length})
                  </h3>
                  {selectedEdge.classifications.map((cl, j) => (
                    <div key={j} style={{ marginBottom: 6, padding: "6px 10px", background: "#1a1830", borderRadius: 6, borderLeft: `3px solid ${accentColor}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#fde68a" }}>{cl.name}</span>
                        <span style={{ fontSize: 9, color: "#94a3b8", padding: "1px 5px", background: "#0c0a14", borderRadius: 3 }}>{cl.type}</span>
                      </div>
                      <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.4 }}>{cl.desc}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* References with source excerpts */}
              {selectedEdge.refs && selectedEdge.refs.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>
                    Sources
                  </h3>
                  {selectedEdge.refs.map((refKey, j) => {
                    const ref = REFERENCES[refKey];
                    if (!ref) return null;
                    const quote = selectedEdge.sourceQuotes?.find((q) => q.ref === refKey);
                    return (
                      <div key={j} style={{ marginBottom: 8, padding: "6px 10px", background: "#1a1830", borderRadius: 6, fontSize: 10, lineHeight: 1.5 }}>
                        <div style={{ color: accentColor, fontWeight: 600, fontFamily: MONO, marginBottom: 2 }}>[{refKey}]</div>
                        <div style={{ color: "#cbd5e1" }}>{ref.full}</div>
                        {(ref.doi || ref.url || ref.isbn) && <div style={{ marginTop: 2 }}><a href={ref.doi ? `https://doi.org/${ref.doi}` : ref.url ? ref.url : `https://search.worldcat.org/isbn/${ref.isbn}`} target="_blank" rel="noopener noreferrer" style={{ color: "#64748b", fontSize: 10, textDecoration: "underline", textDecorationColor: "#334155" }}>{ref.doi ? `DOI: ${ref.doi}` : ref.isbn ? `ISBN: ${ref.isbn}` : "Source ↗"}</a></div>}
                        {quote && (
                          <div style={{ marginTop: 6, padding: "6px 8px", background: "#0c0a14", borderRadius: 4, borderLeft: `2px solid ${accentColor}44`, fontSize: 10, color: "#e2e8f0", lineHeight: 1.5, fontStyle: "italic" }}>
                            {quote.text}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Node links */}
              <div style={{ marginTop: 12, padding: "8px 10px", background: "#1a1830", borderRadius: 6, fontSize: 10, color: "#94a3b8", lineHeight: 1.5 }}>
                <strong>Nodes:</strong>{" "}
                <span style={{ color: "#e2e8f0", cursor: "pointer", textDecoration: "underline", textDecorationColor: "#334155" }}
                  onClick={() => { setSelectedEdge(null); setSelected(srcNode); }}>{srcNode?.name}</span>
                {" → "}
                <span style={{ color: "#e2e8f0", cursor: "pointer", textDecoration: "underline", textDecorationColor: "#334155" }}
                  onClick={() => { setSelectedEdge(null); setSelected(tgtNode); }}>{tgtNode?.name}</span>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
