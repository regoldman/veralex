/**
 * bump-version.mjs
 * ---------------------------------------------------------------------------
 * Bumps the ontology version in one place and propagates it. Usage:
 *
 *   node scripts/bump-version.mjs v00.02
 *
 * Updates:
 *   ontology/manifest.json  -> version + released (today)
 *   CITATION.cff            -> version + date-released
 *   package.json            -> semver equivalent (vMM.mm -> MM.mm.0)
 *
 * Then: add a CHANGELOG.md entry, commit, and tag the release (git tag v00.02).
 * The version format is vMM.mm (two-digit MAJOR, two-digit MINOR).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2];

if (!/^v\d{2}\.\d{2}$/.test(version || "")) {
  console.error('Usage: node scripts/bump-version.mjs vMM.mm   (e.g. v00.02)');
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
const [maj, min] = version.slice(1).split(".").map((n) => parseInt(n, 10));
const semver = `${maj}.${min}.0`;

// manifest.json
const mPath = join(ROOT, "ontology", "manifest.json");
const manifest = JSON.parse(readFileSync(mPath, "utf8"));
manifest.version = version;
manifest.released = today;
writeFileSync(mPath, JSON.stringify(manifest, null, 2) + "\n");

// CITATION.cff (simple line-oriented edit)
const cPath = join(ROOT, "CITATION.cff");
let cff = readFileSync(cPath, "utf8");
cff = cff.replace(/^version:\s*.*$/m, `version: "${version}"`);
cff = cff.replace(/^date-released:\s*.*$/m, `date-released: "${today}"`);
writeFileSync(cPath, cff);

// package.json
const pPath = join(ROOT, "package.json");
const pkg = JSON.parse(readFileSync(pPath, "utf8"));
pkg.version = semver;
writeFileSync(pPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(`Bumped to ${version} (semver ${semver}), released ${today}.`);
console.log("Next: update CHANGELOG.md, commit, then  git tag " + version + "  && git push --tags");
