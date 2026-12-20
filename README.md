# Uniform Room

An app for managing the inventory of a detachment uniform room.

**Status:** project scaffold. There is no app yet.

## Sample data

[sample_cadet_inventory.xlsx](sample_cadet_inventory.xlsx) is an anonymized example of the current tracking spreadsheet. It has one sheet each for Blues, OCPs, PTGs and FDUs, recording sizes, distribution status and quantities issued.

Do not commit real rosters or inventory. `.gitignore` excludes other spreadsheet and CSV files, and a test fails if one is added anyway.

## Checks

Requires Node.js 24. Run:

```sh
npm ci
npm run lint
npm test
```

GitHub Actions runs the same on every pull request and on pushes to `develop` and `main` (see `.github/workflows/ci.yml`).

## Branches

| Branch | Purpose |
|--------|---------|
| `main` | Released work. Changed only by pull request from `develop` |
| `develop` | Where finished features come together |
| `feature/...` | One feature each, branched from `develop` |
