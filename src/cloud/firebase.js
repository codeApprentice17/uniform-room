// Everything that talks to Firebase
import { importBatches } from "../data/records.js";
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
        store.query(store.collection(database, "items"), store.orderBy("order")),
        (snapshot) => callback(snapshot.docs.map((doc) => doc.data())),
        onError
      ),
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
      for (const { movement, change } of records(transaction)) {
        batch.set(store.doc(store.collection(database, "movements")), { ...movement, by, byName: staffName, at: store.serverTimestamp() });
        batch.update(store.doc(database, "items", movement.item), {
          onHand: store.increment(change.onHand),
          unserviceable: store.increment(change.unserviceable)
        });
      }
      return batch.commit();
    },
    async saveImport(inventory) {
      const by = session.currentUser.uid;
      for (const writes of importBatches(inventory)) {
        const batch = store.writeBatch(database);
        for (const { path, data } of writes) {
          batch.set(store.doc(database, ...path), { ...data, by, at: store.serverTimestamp() });
        }
        await batch.commit();
      }
    }
  };
}
