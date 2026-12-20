# Uniform Room

An app for managing the inventory of a detachment uniform room.

**Status:** it imports the item list and shows stock. Issuing and returning come next.

## Run locally

From the repository root:

```sh
python3 -m http.server 8010 --bind 127.0.0.1
```

Open http://localhost:8010 and sign in with a staff account. This uses the live database.

The first time, choose the barcode workbook under **First-time setup**. It saves the items and opening stock for all staff, and can only be done once. Cadet names and notes are not imported. A negative count shows as **Needs count**.

## Firebase

The app uses the `uniform-room` Firebase project for sign-in (email and password, with sign-up turned off) and its database. `firestore.rules` decides who can read and write.

To add a staff member, in the [Firebase console](https://console.firebase.google.com):

1. Under **Authentication → Users**, add them and copy their **User UID**.
2. Under **Firestore Database**, add a document to the `staff` collection with that UID as its ID and a `name` field.

Remove that document to take away access.

To publish the rules and the app:

```sh
npx -y firebase-tools@16.0.1 login
```

```sh
npx -y firebase-tools@16.0.1 deploy --only firestore:rules,hosting
```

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
