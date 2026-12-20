# Uniform Room

An app for managing the inventory of a detachment uniform room.

**Status:** staff can view stock, keep cadet records and log transactions. Requirements come next.

## Run locally

From the repository root:

```sh
python3 -m http.server 8010 --bind 127.0.0.1
```

Open http://localhost:8010 and sign in with a staff account. This uses the live database.

The first time, choose the barcode workbook under **First-time setup**. It saves the items and opening stock for all staff, and can only be done once. Cadet names and notes are not imported. A negative count shows as **Needs count**.

The **Stock** screen is laid out as folders: a group such as OCP or Blues, then a category, then its items. Choosing a status keeps the folders, showing only those with such items. Searching looks through all of them. The groups are worked out from the category names (`src/data/folders.js`).

Each category is stored as one database record, so opening the app reads about 40 records rather than one for every item. Stock saved before this is moved once, with **Move stock into folders**; the old records are left where they were and can no longer change.

## Logging items

Choose **Log items**, what you are doing and, for an issue or return, the cadet. Scan a label with the phone camera or a USB scanner, or type part of the item's name. The camera reads one label, closes and shows what was added, where the quantity can be changed. Adding the same item again adds one. A phone shows only this screen; stock and cadets are managed on a computer.

| Transaction | On hand | Unserviceable | The cadet's items |
|---|---|---|---|
| Issue | Down | | Added |
| Return | Up | | Removed |
| Receive shipment | Up | | |
| Unserviceable | | Up | Removed, if a cadet is chosen |

A note can be saved with any transaction. On a computer, **Transaction log** lists them, newest first, with search and filters for type and date. It reads 50 records at a time, with **Load older** for more. A date range is looked up in the database; search and type cover only the records loaded. It shows transactions recorded in the app; the workbook's past ones are not imported. **Recorded by** is the `name` on the staff list.

Under **Requirements**, staff define what cadets should have: a name, how many, the categories that satisfy it (tick both the men's and women's where either will do), and which branches and AS levels it applies to. A name filter narrows mixed categories, for example `belt`. **Add sample requirements** creates one for every AS level and branch to edit or delete; a sample counts for nothing until a category is chosen for it. Set each cadet's **AS level** under **Cadets**, where the page lists what they have and still need. Only what is recorded in the app counts. For items handed out before it, choose **Already has** under **Log items**: the cadet is recorded as holding them and the stock counts do not change.

Everything a cadet holds is due back after graduation. Under **Returns**, staff set the graduation month and day (in the cadet's class year) and how many days after it graduates have. A cadet leaving before then (set **Leaving before graduation on** under **Cadets**) is due a number of days after that date instead. **Exceptions** let cadets keep categories of items, by branch, AS level, and whether they graduate or leave early. The page lists who still holds items due, and each cadet's page shows their own. A return is logged as usual, with **Return** under **Log items**.

**Recount** under **Log items** sets one item's stock to what is on the shelf. The note is filled in with the old and new counts.

Transactions cannot be edited. **Delete** in the transaction log removes one and reverses its change to the stock; the starting counts from the import cannot be deleted. A copy of each deleted transaction, with who deleted it and when, is kept in the database under `deleted`, visible in the Firebase console. If an item has been recounted since the transaction you delete, check its count. Camera scanning reads Code 39 labels and needs `https` or `localhost`.

## Bulk imports

An admin can load stock and cadets from CSV files. The columns, rules and sample files are in [IMPORTING.md](IMPORTING.md).

## Student IDs

Each cadet is filed under their student ID, so two cadets cannot share one. The roster shows it, and cadets can be searched by it. For a cadet added before IDs were kept, an admin fills it in under **Cadets**; their history moves with it, and so it does if an ID is corrected. Real IDs stay in the database: never commit them.

## AS levels

AS levels move up by themselves once a year, on August 1 unless an admin changes the date under **Requirements**, and each cadet's requirements follow. AS100 becomes AS200, AS150 becomes AS250, AS200 and AS250 become AS300, and AS300 becomes AS400. AS400 and AS500 stay. An admin can set any cadet's level by hand, for someone held back for example, and it moves up from there.

## Roles

There is one **owner**, and any number of **admins** and **staff**. Staff log transactions, including recounts, and can read everything else. Admins can also add, change and delete items, cadets, requirements and return settings, edit notes, delete transactions and run imports. The owner can do all of that and alone manages accounts under **Staff**. `firestore.rules` enforces this.

- **Invite:** only an invited email address gets access. The owner enters a name and email, and the person gets an email to set a password. This needs sign-up turned on in Firebase (Authentication, Settings, User actions, **Enable create**). Signing up alone gives no access.
- **Remove:** takes away all access at once. The unused login stays until deleted under Authentication in the Firebase console, because the free plan has no server code that could delete it.
- **Make admin / Make staff:** gives or takes away admin rights.
- **Make owner:** hands ownership to someone else; you become an admin.
- **First owner:** in the Firebase console, open Firestore, `staff`, your own entry, and set the field `role` to `owner`.

Passing the whole project on is described in [HANDOVER.md](HANDOVER.md).

## Firebase

The app uses the `uniform-room` Firebase project for sign-in (email and password, with sign-up turned off) and its database. `firestore.rules` decides who can read and write.

To add a staff member, in the [Firebase console](https://console.firebase.google.com):

1. Under **Authentication → Users**, add them and copy their **User UID**.
2. Under **Firestore Database**, add a document to the `staff` collection with that UID as its ID and a `name` field.

Remove that document to take away access.

### Automatic deployment

Once the tests pass, GitHub Actions publishes what was merged:

| Branch | What is deployed | Where |
|--------|------------------|-------|
| `develop` | The site only | A test link that expires 7 days after the last deploy, shown in the run's summary |
| `main` | Site and rules | https://uniform-room.web.app |

The test link uses the same accounts and database as the live app, so changes made there are real. Changed rules take effect only once they reach `main`.

One-time setup, so GitHub can publish to the project (repeat it if the project or repository changes hands):

1. In the [Google Cloud console](https://console.cloud.google.com/iam-admin/serviceaccounts), choose the `uniform-room` project and create a service account, for example `github-deploy`.
2. Give it these roles: **Firebase Hosting Admin**, **Firebase Rules Admin**, **Service Usage Consumer** and **API Keys Viewer**.
3. Under its **Keys** tab, choose **Add key → Create new key → JSON**. A file downloads.
4. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**. Name it `FIREBASE_SERVICE_ACCOUNT` and paste the whole file as the value.
5. Delete the downloaded file. It can publish to the project, so never commit or send it.

### Publishing by hand

```sh
npx -y firebase-tools@16.0.1 login
```

```sh
npx -y firebase-tools@16.0.1 deploy --only firestore:rules,hosting
```

## On a phone

Open https://uniform-room.web.app on the phone. On iPhone, use Safari's **Share → Add to Home Screen**. On Android, use Chrome's **Install app** or **Add to Home screen**. It needs a connection to work.

## Spreadsheets

Keep spreadsheets, including anonymized samples, on your own computer. Do not commit rosters or inventory: `.gitignore` excludes spreadsheet and CSV files, and a test fails if one is added anyway.

## Checks

Requires Node.js 24. Run:

```sh
npm ci
npm run lint
npm test
```

GitHub Actions runs the same on every pull request and on pushes to `develop` and `main`, then deploys what was merged (see `.github/workflows/ci.yml`).

## Branches

| Branch | Purpose |
|--------|---------|
| `main` | Released work. Changed only by pull request from `develop` |
| `develop` | Where finished features come together |
| `feature/...` | One feature each, branched from `develop` |
