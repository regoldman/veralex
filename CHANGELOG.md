# Changelog

All notable changes to the VeraLex ontology are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions use `vMM.mm` (see
`ontology/manifest.json` and CONTRIBUTING.md for the versioning policy).

Each release should be committed and git-tagged (`git tag v00.02`) so a specific
version of the ontology can be referenced permanently.

## [Unreleased]

- _Add entries here as you change the ontology, then bump the version on release._

## [v00.01] — 2026-07-16

Initial public release. Abdomen & pelvis.

### Added
- 137 arterial concepts (65 carrying RadLex identifiers, 72 VeraLex extensions)
  across the celiac, mesenteric, renal, adrenal, gonadal, and iliac/pelvic
  territories, down to hepatic Couinaud-segmental and renal-segmental level.
- 185 relations: `branch_of` hierarchy, `variant` origins with literature-derived
  prevalence, and named `anastomosis` collateral pathways.
- Stable VERAIDs (`VERAID0001`–`VERAID0143`) for every concept.
- Full referencing: every concept and relation cites at least one source — primary
  studies where available, otherwise a general atlas reference (Uflacker's Atlas of
  Vascular Anatomy 3rd ed.; Netter's Atlas of Human Anatomy 2nd ed. for major vessels).
- Interactive viewer, generated `EXTENSIONS.md` + CSV extension tables, and an
  ontology validation script.
