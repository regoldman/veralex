# Changelog

All notable changes to the VeraLex ontology are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions use `vMM.mm` (see
`ontology/manifest.json` and CONTRIBUTING.md for the versioning policy).

Each release should be committed and git-tagged (`git tag v00.02`) so a specific
version of the ontology can be referenced permanently.

## [Unreleased]

- _Add entries here as you change the ontology, then bump the version on release._

## [v00.02] — 2026-07-22

Abdomen & pelvis. Adds citable identifiers for relations, the arc of Bühler, and
search in the viewer. No existing VERAID changed meaning, so this is a MINOR bump.

### Added
- **Arc of Bühler** (`VERAID0135`) — the persistent embryonic ventral segmental
  anastomosis between the celiac trunk and SMA, independent of the
  pancreaticoduodenal arcades and the dorsal pancreatic a. Modelled as a concept
  with two `variant` relations (`VERAREL0183` celiac side, `VERAREL0184` SMA side),
  following the arc of Riolan pattern, so the vessel carries its own identifier for
  labelling rather than existing only as a connection. Prevalence 0.9–2.9%
  (pooled 1.7%). New references: Kowalczyk et al. 2023 (meta-analysis, 11 studies /
  3685 patients), Saad et al. 2005, Song et al. 2002.
- **Citable identifiers for relations.** Every edge in `edges.json` now carries an
  inline `veraid` in a dedicated namespace, `VERAREL0001`–`VERAREL0182`. Relations
  are now individually citable, and each extension relation is listed by identifier
  in `EXTENSIONS.md` and `extensions-relations.csv`.
- `scripts/next-veraid.mjs` (`npm run next-id`) — reports the next free identifier
  in each namespace and flags retired numbers.
- `manifest.json` now records both identifier namespaces and the allocation policy.
- **Search.** The viewer has a search box (`⌘K` / `Ctrl-K`) over both concepts
  and relations, matching names, descriptions, identifiers (VERAID, VERAREL,
  RadLex RID, FMA), relation labels, prevalence ranges, classification schemes,
  endpoint names, and derived initialisms such as `SMA`. Results are grouped by
  namespace and keyboard-navigable. Search covers the whole ontology: a result
  hidden by the depth, region, or relation-type filters is flagged as such, and
  selecting it relaxes the responsible control and reports what it changed.
- `scripts/test-search.mjs` (`npm run test:search`) — ranking regression tests,
  wired into CI ahead of the build.
- **Viewer shows relation identifiers.** The relation detail panel displays the
  edge's `VERAREL` identifier, and every row in a concept's Connections list shows
  the identifier of the relation it represents.

### Changed
- Viewer: concept and relation identifiers now render through a single shared
  `IdChip` component, so the two namespaces are presented identically.
- `validate.mjs` enforces the relation namespace: every edge has a `veraid`, it
  matches `VERAREL####`, it is unique, and the concept and relation namespaces
  cannot leak into each other.

### Fixed
- `CONTRIBUTING.md` instructed contributors to cite `netterAtlas` for major named
  vessels, but no such key exists in `references.json` — following that guidance
  would fail `npm run validate`. The mention is removed and the concept-provenance
  rule (RadLex id **or** FMA cross-reference **or** citation) is now stated
  explicitly, matching what the validator actually enforces.
- Corrected the v00.01 claim that every concept cites a source. All 182 relations
  do; 43 of 134 concepts carried a bibliographic reference, the rest being anchored
  by their RadLex and FMA mappings. The entry also credited a Netter atlas that was
  never part of the reference set.
- Search: selecting a concept that exists only through variant or anastomosis
  relations (the arc of Riolan) appeared to do nothing. Such a node is removed
  from the graph entirely when its relations are hidden, not merely dimmed, so
  auto-reveal now enables the relation types a concept needs in order to be
  drawn at all — and the result list flags it as hidden beforehand.
- Search: centering was driven from the force simulation's tick handler, which
  stops running once the layout settles, so a second selection that did not
  rebuild the graph never panned. Centering now runs on its own animation-frame
  loop, pans as soon as the layout settles, and gives up waiting after ~1.2s
  rather than stalling. Pulses from a previous selection are interrupted so their
  queued transitions cannot overwrite the new focus.
- Corrected the entity and relation counts in `README.md` and in the v00.01 entry
  below. The published figures (137 concepts / 185 relations / `VERAID0143`)
  described the ontology *before* the FMA cross-referencing pass, which removed
  three nodes, merged two bilateral pairs, and renumbered VERAIDs contiguously.
  The data as released has always been 134 concepts and 182 relations.

## [v00.01] — 2026-07-16

Initial public release. Abdomen & pelvis.

### Added
- 134 arterial concepts (65 carrying RadLex identifiers, 69 VeraLex extensions)
  across the celiac, mesenteric, renal, adrenal, gonadal, and iliac/pelvic
  territories, down to hepatic Couinaud-segmental and renal-segmental level.
- 182 relations: `branch_of` hierarchy (133), `variant` origins with
  literature-derived prevalence (39), and named `anastomosis` collateral
  pathways (10).
- Stable VERAIDs (`VERAID0001`–`VERAID0134`) for every concept.
- Provenance for every concept and relation. All relations cite at least one source —
  primary studies where available, otherwise Uflacker's Atlas of Vascular Anatomy
  (3rd ed.). Concepts are anchored by a RadLex identifier, an FMA cross-reference, or
  a bibliographic reference; 43 carry a citation and the remainder are anchored by
  their RadLex and FMA mappings.
- Interactive viewer, generated `EXTENSIONS.md` + CSV extension tables, and an
  ontology validation script.
