# Deploying VeraLex

The interactive viewer is a static Vite build published to **GitHub Pages** by the
workflow at [`.github/workflows/deploy.yml`](./workflows/deploy.yml).

## One-time setup

In the repository, go to **Settings → Pages → Build and deployment** and set
**Source** to **GitHub Actions**.

## How it works

On every push to `main`, the workflow:

1. installs dependencies,
2. runs `npm run validate` (fails the build if the ontology is inconsistent),
3. runs the graph-integrity and search regression tests,
4. runs `npm run generate:extensions` (refreshes `EXTENSIONS.md` and the CSVs),
5. builds the site with `npm run build`, and
6. publishes `dist/` to GitHub Pages.

The live viewer is served at `https://regoldman.github.io/veralex/`.

## Local build

```bash
npm install
npm run build     # output in dist/
npm run preview   # serve the production build locally
```

## Releasing a versioned snapshot

To make a specific ontology version permanently referenceable, bump and tag it (see
[`CONTRIBUTING.md`](../CONTRIBUTING.md)):

```bash
node scripts/bump-version.mjs v00.02
git commit -am "Release v00.02"
git tag v00.02 && git push --tags
```

GitHub then provides a permanent snapshot and download for that tag.
