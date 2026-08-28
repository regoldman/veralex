<p align="center">
  <img src="assets/veralex-icon.png" alt="VeraLex logo" width="180" />
</p>

# VeraLex — Arterial Ontology

**Vascular Evidence-based Reference Anatomy (VeraLex)** is an interactive,
evidence-based ontology of the abdominal and pelvic arterial tree. It extends
the [RadLex](https://radlex.org/) ontology with additional anatomical
granularity and models variant arterial origins and anastomoses with
prevalence data drawn from the peer-reviewed literature.

- **Live viewer:** https://regoldman.github.io/veralex/
- **Ontology data (JSON):** [`/ontology`](./ontology)
- **Extensions beyond RadLex:** [`ontology/EXTENSIONS.md`](./ontology/EXTENSIONS.md)

![VeraLex viewer — the interactive arterial graph](assets/veralex-screenshot.png)

## What's in the graph

The current release covers the **abdomen and pelvis**: 135 arterial
entities and 184 relations spanning the celiac, mesenteric, renal, adrenal,
gonadal, and iliac/pelvic territories, down to hepatic Couinaud segmental and
renal segmental level. Additional body regions are planned for future releases.
The version is recorded in [`ontology/manifest.json`](./ontology/manifest.json)
and on the [releases](https://github.com/regoldman/veralex/releases) page.

Both concepts and relations carry stable, citable identifiers in two separate,
permanent namespaces:

- **`VERAID####`** — concepts (`VERAID0001`–`VERAID0135`), mapped in
  [`ontology/veraid-map.json`](./ontology/veraid-map.json). Where a RadLex concept
  exists its `RIDxxxxx` identifier is retained for interoperability; concepts
  VeraLex adds have descriptive internal IDs.
- **`VERAREL####`** — relations (`VERAREL0001`–`VERAREL0184`), stored inline on
  each edge in [`ontology/edges.json`](./ontology/edges.json).

Identifiers are never reused. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the
allocation policy.

Three relation types are modeled:

- `branch_of` — standard arterial hierarchy (parent → branch)
- `variant` — an alternative origin (e.g. a replaced right hepatic artery from
  the SMA), with prevalence ranges, classification schemes, and citations
- `anastomosis` — named collateral pathways (e.g. arc of Riolan, corona mortis)

## Searching the graph

The viewer has a search box (`⌘K` / `Ctrl-K`) covering both namespaces at once:
concept names, descriptions, VERAIDs, RadLex RIDs and FMA cross-references;
relation VERARELs, labels, prevalence ranges, classification schemes (Michel,
Hiatt, Uflacker), and the names of both endpoints. Common initialisms such as
`SMA`, `CHA`, and `IMA` are derived from the vessel names, so they resolve even
though the names are written out in full.

Search always spans the **whole** ontology, not just what is currently drawn.
When a result is hidden by the depth slider, the region filter, or the
variant/anastomosis toggles, it is flagged in the result list and selecting it
relaxes exactly the controls in the way, reporting what it changed.

Variant edges attach to the *existing* target node, so toggling variants on adds
an alternative parent without duplicating the downstream sub-tree.

## How VeraLex extends RadLex

RadLex provides arterial concepts to roughly the named-branch level and does not
model variant origins or anastomoses. VeraLex adds:

- **70 concepts** with no RadLex identifier — finer-grained sub-anatomy
  (hepatic Couinaud segments; renal segmental anatomy per Graves; splenic,
  pancreatic, GI, adrenal, and pelvic sub-branches).
- **51 relations** RadLex does not encode — 41 variant origins and 10
  anastomoses, each with literature-derived prevalence and sources.

The complete, itemized list is in [`ontology/EXTENSIONS.md`](./ontology/EXTENSIONS.md),
with machine-readable `extensions-concepts.csv` and `extensions-relations.csv`
alongside it. These three are **generated artifacts** — produced from the ontology
data and overwritten on every run, so don't hand-edit them. To change what they
contain, edit the source data (`ontology/nodes.json`, `edges.json`,
`references.json`) and regenerate:

```bash
npm run generate:extensions
```

This scope is **additions only**; it does not attempt a full structural diff of
concepts shared with RadLex.

## Extending VeraLex

VeraLex is meant to be extended — with new concepts, relations, references, or
whole body regions. The source of truth is the data in `ontology/` (not the
generated files above). See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for the full
workflow: how to add a concept and assign a permanent VERAID, how to add relations
and references, how to validate your changes (`npm run validate`), and how to
version and tag a release so a specific version stays citable over time.

## Repository structure

```
ontology/                 canonical, citable ontology data (CC BY 4.0)
  nodes.json              arterial concepts
  edges.json              relations (branch_of / variant / anastomosis) + VERAREL ids
  references.json         literature sources (short + full + doi/isbn)
  veraid-map.json         internal id → VERAID (and RadLex RID where present)
  regions.json            region colors + labels for the viewer
  manifest.json           version, coverage, licenses, id namespaces (source of truth)
  EXTENSIONS.md           generated: additions beyond RadLex
  extensions-*.csv        generated: machine-readable extension tables
scripts/
  generate-extensions.mjs generate EXTENSIONS.md + CSVs from the data
  validate.mjs            check ontology invariants (run before committing)
  test-search.mjs         search ranking regression tests
  next-veraid.mjs         report the next free VERAID / VERAREL
  bump-version.mjs        bump the version across manifest/citation/package
src/
  ArterialGraph.jsx       the interactive viewer (imports from /ontology)
  search.js               search index + ranking over concepts and relations
  main.jsx                app entry point
CONTRIBUTING.md           how to extend and version VeraLex
CHANGELOG.md              per-version history
.github/DEPLOYMENT.md     how the site is built and deployed
```

## Run locally

Requires Node 18+.

```bash
npm install
npm run dev                 # start the dev server
npm run validate            # check ontology invariants
npm run test:search         # search ranking regression tests
npm run generate:extensions # rebuild EXTENSIONS.md + CSVs from the data
npm run next-id             # next free VERAID / VERAREL identifier
npm run build               # production build into dist/
npm run check               # validation, tests, generated-file check, and build
npm run preview             # preview the production build
```

## Deployment

The viewer is published to GitHub Pages by `.github/workflows/deploy.yml` on every
push to `main`. Setup and details are in
[`.github/DEPLOYMENT.md`](./.github/DEPLOYMENT.md).

## Licensing

This project is dual-licensed:

- **Code** (the viewer and scripts) — Apache License 2.0 (see [`LICENSE`](./LICENSE))
- **Ontology data** (the `/ontology` directory) — Creative Commons Attribution
  4.0 International, CC BY 4.0 (see [`LICENSE-DATA`](./LICENSE-DATA))

If you use the ontology, please attribute it and cite the repository (see below).

## Citation

Citation metadata is in [`CITATION.cff`](./CITATION.cff); GitHub renders a
**"Cite this repository"** button from it. Please complete the author list,
affiliation, ORCID, and repository URL before publishing.

## Disclaimer

RadLex® is a registered trademark of the Radiological Society of North America
(RSNA). RadLex identifiers are used here for interoperability only. **VeraLex is
an independent, research-oriented extension and is not affiliated with, endorsed
by, or reviewed by RSNA or the RadLex project.** The ontology is intended as an
anatomical reference for research and education and is **not a medical device
and not intended for clinical decision-making.**
