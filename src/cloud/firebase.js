// Everything that talks to Firebase
import { importBatches } from "../data/records.js";
import { firebaseConfig } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";

export async function firebaseBackend() {
  const [app, auth, store] = await Promise.all(["app", "auth", "firestore"].map((part) => import(`${SDK}firebase-${part}.js`)));
  const firebase = app.initializeApp(firebaseConfig);
  const session = auth.getAuth(firebase);
  // Nothing is cached on disk, so signing out leaves no data on a shared computer
  const database = store.getFirestore(firebase);

  return {
    onUser: (callback) => auth.onAuthStateChanged(session, callback),
    signIn: (email, password) => auth.signInWithEmailAndPassword(session, email, password),
    resetPassword: (email) => auth.sendPasswordResetEmail(session, email),
    signOut: () => auth.signOut(session),
    isStaff: async (uid) => (await store.getDoc(store.doc(database, "staff", uid))).exists(),
    watchSetUp: (callback, onError) =>
      store.onSnapshot(store.doc(database, "meta", "setup"), (snapshot) => callback(snapshot.exists()), onError),
    watchItems: (callback, onError) =>
      store.onSnapshot(
        store.query(store.collection(database, "items"), store.orderBy("order")),
        (snapshot) => callback(snapshot.docs.map((doc) => doc.data())),
        onError
      ),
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
