// Everything that talks to Firebase
import { folderId, itemsIn } from "../data/folders.js";
import { folderWrites, importBatches } from "../data/records.js";
import { records } from "../data/transactions.js";
import { firebaseConfig } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";

export async function firebaseBackend() {
  const [app, auth, store] = await Promise.all(["app", "auth", "firestore"].map((part) => import(`${SDK}firebase-${part}.js`)));
  const firebase = app.initializeApp(firebaseConfig);
  const session = auth.getAuth(firebase);
  // Nothing is cached on disk, so signing out leaves no data on a shared computer
  const database = store.getFirestore(firebase);

  // The signed-in person's name on the staff list, saved with what they record
  let staffName = "";

  // Which folder each barcode is in, learned from the stock as it arrives
  let folderOf = new Map();

  // Writes { path, data } records all at once, marked with who and when
  const commit = (writes) => {
    const batch = store.writeBatch(database);
    const by = session.currentUser.uid;
    for (const { path, data } of writes) {
      batch.set(store.doc(database, ...path), { ...data, by, at: store.serverTimestamp() });
    }
    return batch.commit();
  };

  const history = ({ from, before }, ...more) => store.query(
    store.collection(database, "movements"),
    ...(from ? [store.where("at", ">=", from)] : []),
    ...(before ? [store.where("at", "<", before)] : []),
    store.orderBy("at", "desc"),
    ...more
  );
  const toRecord = (doc) => {
    // A save that has not reached the server yet has no time, so this device's is shown
    const data = doc.data({ serverTimestamps: "estimate" });
    return { ...data, id: doc.id, at: data.at.toDate(), cursor: doc };
  };

  return {
    onUser: (callback) => auth.onAuthStateChanged(session, callback),
    signIn: (email, password) => auth.signInWithEmailAndPassword(session, email, password),
    resetPassword: (email) => auth.sendPasswordResetEmail(session, email),
    signOut: () => auth.signOut(session),
    async isStaff(uid) {
      const entry = await store.getDoc(store.doc(database, "staff", uid));
      staffName = String(entry.data()?.name ?? "");
      return entry.exists();
    },
    watchSetUp: (callback, onError) =>
      store.onSnapshot(store.doc(database, "meta", "setup"), (snapshot) => callback(snapshot.exists()), onError),
    watchItems: (callback, onError) =>
      store.onSnapshot(
        store.collection(database, "folders"),
        (snapshot) => {
          const items = itemsIn(snapshot.docs.map((doc) => doc.data()));
          folderOf = new Map(items.map((item) => [item.code, folderId(item.category)]));
          callback(items);
        },
        onError
      ),
    // Once, for stock saved as one record for each item. The security rules no longer let those
    // records change, so nothing can be saved to them while they are copied. They are left in place.
    async moveToFolders() {
      const found = await store.getDocsFromServer(store.collection(database, "items"));
      await commit(folderWrites(found.docs.map((doc) => doc.data())));
    },
    // Movements newest first, a page at a time. "from" and "before" are dates that bound the range, and
    // "after" is the last record of the page before.
    async historyPage({ from, before, after }, size) {
      const next = after ? [store.startAfter(after.cursor)] : [];
      const found = await store.getDocs(history({ from, before }, ...next, store.limit(size)));
      return found.docs.map(toRecord);
    },
    // Follows what is added after "newest", without reading the older records again
    watchNewer({ from, before, newest }, callback, onError) {
      const upTo = newest ? [store.endBefore(newest.cursor)] : [];
      return store.onSnapshot(history({ from, before }, ...upTo), (snapshot) => callback(snapshot.docs.map(toRecord)), onError);
    },
    watchCadets: (callback, onError) =>
      store.onSnapshot(
        store.collection(database, "cadets"),
        (snapshot) => callback(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))),
        onError
      ),
    // All requirements are in one record, so reading them costs one read. Each is saved by its own
    // name in that record, so two people editing different ones do not overwrite each other.
    watchRequirements: (callback, onError) =>
      store.onSnapshot(
        store.doc(database, "meta", "requirements"),
        (snapshot) => callback(Object.entries(snapshot.data()?.list ?? {}).map(([id, entry]) => ({ ...entry, id }))),
        onError
      ),
    saveRequirement: ({ id = crypto.randomUUID(), ...requirement }) =>
      store.setDoc(store.doc(database, "meta", "requirements"), { list: { [id]: requirement } },
        { mergeFields: [new store.FieldPath("list", id)] }),
    addRequirements: (list) =>
      store.setDoc(store.doc(database, "meta", "requirements"),
        { list: Object.fromEntries(list.map(({ id, ...requirement }) => [id, requirement])) },
        { mergeFields: list.map(({ id }) => new store.FieldPath("list", id)) }),
    deleteRequirement: (id) =>
      store.updateDoc(store.doc(database, "meta", "requirements"), new store.FieldPath("list", id), store.deleteField()),
    // A cadet without an id is new
    saveCadet: ({ id, ...cadet }) =>
      store.setDoc(id ? store.doc(database, "cadets", id) : store.doc(store.collection(database, "cadets")), cadet),
    cadetMovements: async (id) =>
      (await store.getDocs(store.query(store.collection(database, "movements"), store.where("cadet", "==", id))))
        .docs.map((doc) => doc.data()),
    // All of a transaction is saved, or none of it
    saveTransaction(transaction) {
      const batch = store.writeBatch(database);
      const by = session.currentUser.uid;
      // One update for each folder touched, listing the counts that change in it
      const changes = new Map();
      for (const { movement, change } of records(transaction)) {
        batch.set(store.doc(store.collection(database, "movements")), { ...movement, by, byName: staffName, at: store.serverTimestamp() });
        // Recording what a cadet already has leaves the stock alone
        if (!change.onHand && !change.unserviceable) continue;
        const folder = folderOf.get(movement.item);
        if (!changes.has(folder)) changes.set(folder, []);
        for (const count of ["onHand", "unserviceable"]) {
          changes.get(folder).push(new store.FieldPath(count, movement.item), store.increment(change[count]));
        }
      }
      for (const [folder, fields] of changes) batch.update(store.doc(database, "folders", folder), ...fields);
      return batch.commit();
    },
    async saveImport(inventory) {
      for (const writes of importBatches(inventory)) await commit(writes);
    }
  };
}
