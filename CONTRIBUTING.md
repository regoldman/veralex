# Contributing to VeraLex

VeraLex is designed to be extended. This guide explains how to add or modify
concepts, relations, and references, and how to version and release your changes.

## Source of truth vs. generated files

You edit the **source** files in `ontology/`:

| File | Contains |
|---|---|
| `nodes.json` | arterial concepts |
| `edges.json` | relations (`branch_of` / `variant` / `anastomosis`) |
| `references.json` | literature sources |
| `veraid-map.json` | internal id → VERAID |
| `regions.json` | region colors + labels |
| `manifest.json` | version, coverage, licenses (the version source of truth) |

You do **not** hand-edit the generated artifacts — `EXTENSIONS.md`,
`extensions-concepts.csv`, and `extensions-relations.csv` are produced from the
source files and are overwritten every time the generator runs. Change the source,
then regenerate.

## The workflow

```bash
npm install
# 1. edit ontology/nodes.json, edges.json, references.json (see below)
npm run validate            # check invariants before committing
npm run generate:extensions # refresh EXTENSIONS.md + CSVs from the data
npm run dev                 # preview the graph locally
```

Before opening a pull request, run the same complete check used by CI:

```bash
npm run check
```

This validates the ontology, runs the search regression suite, verifies that
the generated extension documentation is committed and current, and builds the
production viewer. Pull requests run this command automatically with read-only
repository permissions; deployment remains limited to pushes to `main`.

`npm run validate` is the guardrail — it fails if any invariant below is broken.

## Adding a concept (node)

Add an object to `ontology/nodes.json`:

```json
{ "id": "PEL_NEW", "name": "New pelvic branch a.", "region": "pelvis", "level": 5,
  "desc": "Short description of the vessel.", "refs": ["uflackerAtlas"] }
```

- **id** — use the RadLex `RIDxxxxx` id when the concept exists in RadLex.
  Otherwise use a descriptive prefix for the VeraLex extension:
  `SEG_` (hepatic segmental), `REN_` (renal segmental), `SPL_`, `PAN_`, `GI_`,
  `ADR_`, `PEL_`. Keep ids unique.
- **region** — must be a key present in `regions.json` (add one there if needed).
- **level** — depth in the tree (0 = aorta). Used by the viewer's depth control.
- **refs** — at least one reference key (see "References" below). Every node must
  be referenced.

Then assign it a **VERAID** in `ontology/veraid-map.json`:

```json
"PEL_NEW": "VERAID0135"
```

To find the next free number in either namespace without scanning the files:

```bash
npm run next-id        # or: npm run next-id -- 5   for the next five
```

VERAIDs are the citable identifiers. **They are permanent and are never reused.**
Always take the next unused number; never renumber or repurpose an existing VERAID.
If a concept is retired, leave its VERAID mapped and mark the concept deprecated —
do not delete the id and hand the number to something else.

## Adding a relation (edge)

Add an object to `ontology/edges.json`:

```json
{ "veraid": "VERAREL0183", "source": "RID906", "target": "PEL_NEW",
  "relation": "branch_of", "refs": ["uflackerAtlas"] }
```

- **veraid** — the citable relation identifier, `VERAREL####`. Unlike concepts,
  relations carry their identifier **inline** (edges have no separate id to key an
  external map on). Get the next free number with `npm run next-id`.
- **relation** — one of `branch_of` (parent → branch), `variant` (alternative
  origin; add `variantName`, `prevalenceRange`, and `classifications` where known),
  or `anastomosis` (collateral pathway; add a `label`).
- **source** / **target** — must be existing node ids.
- **refs** — at least one reference key. Every edge must be referenced.

## The two identifier namespaces

VeraLex identifiers come in two namespaces. Both are permanent, both are allocated
from the high-water mark, and neither ever reuses a retired number.

| Namespace | Applies to | Lives in |
|---|---|---|
| `VERAID####` | concepts (nodes) | `ontology/veraid-map.json`, keyed by internal node id |
| `VERAREL####` | relations (edges) | `ontology/edges.json`, inline `veraid` property |

`VERAREL` is deliberately **not** a superstring of `VERAID`, so a pattern matching
one namespace can never partially match the other — `/^VERAID\d{4}$/` and
`/^VERAREL\d{4}$/` are mutually exclusive. `npm run validate` enforces the format,
uniqueness, and that neither namespace leaks into the other.

Note the naming wart: "VERAID" reads as "VeraLex ID," but it denotes **concepts
only**. The node identifiers are permanent by policy and cannot be renamed, so the
two-namespace split is the documented convention.

## References

Add sources to `ontology/references.json`. Each entry has `short`, `full`, and
**exactly one identifier** — `doi` for articles, `isbn` for books:

```json
"smith2027": { "short": "Smith et al. 2027", "full": "Smith J, et al. Title. Journal. 2027;1:1-9.", "doi": "10.xxxx/xxxxx" }
```

Books may also carry a `url` (catalog/publisher record) for a precise link, but the
identifier is still `isbn`. Where no single primary study applies, cite the general
atlas reference already in the file (`uflackerAtlas`).

Every **relation** must cite at least one source. A **concept** needs provenance from
one of three places — a RadLex `RIDxxxxx` identifier, an FMA cross-reference, or a
bibliographic reference — so a concept anchored to RadLex or FMA does not additionally
require a citation. `npm run validate` enforces this.

## Versioning and releasing

The version lives in `ontology/manifest.json` and uses `vMM.mm`:

- **MINOR** bump (e.g. `v00.01` → `v00.02`) — additive changes: new concepts,
  edges, references, or description edits.
- **MAJOR** bump (e.g. `v00.09` → `v01.00`) — breaking changes: removing or
  changing the meaning of an existing VERAID, or restructuring the hierarchy.

To cut a release:

```bash
node scripts/bump-version.mjs v00.02   # updates manifest, CITATION.cff, package.json
# add a dated entry to CHANGELOG.md describing what changed
git commit -am "Release v00.02"
git tag v00.02 && git push --tags      # the tag is the permanent, citable snapshot
```

The git tag is how others reference a specific version of the ontology over time.
