// Everything that talks to Firebase
import { buildFolders, folderId, itemsIn } from "../data/folders.js";
import { folderWrites, importBatches } from "../data/records.js";
import { roleOf } from "../data/roles.js";
import { recountNote, records, reversal } from "../data/transactions.js";
import { firebaseConfig } from "./firebase-config.js";
import { freshenToken } from "./token.js";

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

  // The change to one item's counts, as the field names and values an update of its folder takes
  const countUpdate = (item, change) => ["onHand", "unserviceable"]
    .flatMap((count) => [new store.FieldPath(count, item), store.increment(change[count])]);
  const folderRecord = (item) => store.doc(database, "folders", folderOf.get(item));

  // A list that staff edit, such as the requirements, is one record, so reading it costs one read. Each
  // entry is saved under its own name in it, so two people editing different ones do not overwrite each other.
  const listRecord = (name) => store.doc(database, "meta", name);
  const watchList = (name, callback, onError) =>
    store.onSnapshot(
      listRecord(name),
      (snapshot) => callback(Object.entries(snapshot.data()?.list ?? {}).map(([id, entry]) => ({ ...entry, id }))),
      onError
    );
  const saveEntries = (name, entries) =>
    store.setDoc(listRecord(name), { list: Object.fromEntries(entries.map(({ id, ...entry }) => [id, entry])) },
      { mergeFields: entries.map(({ id }) => new store.FieldPath("list", id)) });
  const saveEntry = (name, { id = crypto.randomUUID(), ...entry }) => saveEntries(name, [{ ...entry, id }]);
  const deleteEntry = (name, id) =>
    store.updateDoc(listRecord(name), new store.FieldPath("list", id), store.deleteField());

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

  // Takes an item out of its folder, and the folder away with its last item
  const removeFrom = (transaction, folder, code) => {
    if (Object.keys(folder.data().items).length === 1) return transaction.delete(folder.ref);
    transaction.update(folder.ref, ...["items", "onHand", "unserviceable"]
      .flatMap((map) => [new store.FieldPath(map, code), store.deleteField()]));
  };

  // A second, separate sign-in used only to create someone's login, so that the owner stays signed in
  let spare = null;
  const spareAuth = () => {
    spare ??= auth.initializeAuth(app.initializeApp(firebaseConfig, "invite"), { persistence: auth.inMemoryPersistence });
    return spare;
  };
  const staffEntry = (uid) => store.doc(database, "staff", uid);

  // Counts sign-in changes, so that one overtaken while its token was being replaced is dropped
  let change = 0;

  return {
    onUser: (callback) => auth.onAuthStateChanged(session, async (user) => {
      const asked = ++change;
      await freshenToken(user);
      if (asked === change) callback(user);
    }),
    signIn: (email, password) => auth.signInWithEmailAndPassword(session, email, password),
    resetPassword: (email) => auth.sendPasswordResetEmail(session, email),
    signOut: () => auth.signOut(session),
    // Someone invited who already had a login joins the staff list here, the first time they sign in
    async staffRole(uid) {
      let entry = (await store.getDoc(staffEntry(uid))).data();
      const { email, emailVerified } = session.currentUser;
      if (!entry && emailVerified) {
        const invite = store.doc(database, "invites", email);
        const invited = (await store.getDoc(invite)).data();
        if (invited) {
          entry = { name: invited.name, email, role: "staff" };
          const batch = store.writeBatch(database);
          batch.set(staffEntry(uid), entry);
          batch.delete(invite);
          await batch.commit();
        }
      }
      staffName = String(entry?.name ?? "");
      return roleOf(entry);
    },
    // The staff list, which only the owner may read
    watchStaff: (callback, onError) =>
      store.onSnapshot(
        store.collection(database, "staff"),
        (snapshot) => callback(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))),
        onError
      ),
    // Creates the login with a password nobody knows; they choose their own from the email sent next.
    // If the address already has a login, an invitation waits for it to sign in.
    async createStaff({ name, email }) {
      let uid;
      try {
        const password = `${crypto.randomUUID()}aA1!`;
        uid = (await auth.createUserWithEmailAndPassword(spareAuth(), email, password)).user.uid;
        await auth.signOut(spareAuth());
      } catch (error) {
        if (error?.code !== "auth/email-already-in-use") throw error;
        return store.setDoc(store.doc(database, "invites", email), { name });
      }
      return store.setDoc(staffEntry(uid), { name, email, role: "staff" });
    },
    setRole: (uid, role) => store.updateDoc(staffEntry(uid), { role }),
    // Both change at once, so there is always exactly one owner
    transferOwner(uid) {
      const batch = store.writeBatch(database);
      batch.update(staffEntry(uid), { role: "owner" });
      batch.update(staffEntry(session.currentUser.uid), { role: "admin", handedTo: uid });
      return batch.commit();
    },
    deleteCadet: (id) => store.deleteDoc(store.doc(database, "cadets", id)),
    setNote: (id, note) =>
      store.updateDoc(store.doc(database, "movements", id), { note: note || store.deleteField() }),
    // Adds or changes an item, moving it between folders if its category changed. A count left as it
    // was keeps whatever it is now, so a transaction saved in the meantime is not undone.
    saveItem(item, original) {
      const { code, name, category, order } = item;
      const to = store.doc(database, "folders", folderId(category));
      const from = original ? store.doc(database, "folders", folderId(original.category)) : null;
      return store.runTransaction(database, async (transaction) => {
        const target = await transaction.get(to);
        const moved = from && from.path !== to.path;
        const source = moved ? await transaction.get(from) : target;
        const count = (key) => (original && item[key] === original[key] ? source.data()[key][code] ?? 0 : item[key]);
        const onHand = count("onHand");
        const unserviceable = count("unserviceable");
        if (target.exists()) {
          transaction.update(to,
            new store.FieldPath("items", code), { name, order },
            new store.FieldPath("onHand", code), onHand,
            new store.FieldPath("unserviceable", code), unserviceable);
        } else {
          transaction.set(to, {
            name: category, order,
            items: { [code]: { name, order } }, onHand: { [code]: onHand }, unserviceable: { [code]: unserviceable }
          });
        }
        if (moved) removeFrom(transaction, source, code);
      });
    },
    // Adds and changes many items at once. Every folder touched is read and written together, so the
    // import lands whole or not at all, and on top of whatever was saved just before it.
    importStock(changes) {
      const ids = [...new Set([...folderOf.values(), ...changes.map((item) => folderId(item.category))])];
      const folder = (id) => store.doc(database, "folders", id);
      return store.runTransaction(database, async (transaction) => {
        const found = await Promise.all(ids.map((id) => transaction.get(folder(id))));
        const markers = ["folders", "setup"].map((name) => store.doc(database, "meta", name));
        const marked = await Promise.all(markers.map((marker) => transaction.get(marker)));
        const before = found.filter((snapshot) => snapshot.exists()).map((snapshot) => snapshot.data());
        const list = new Map(itemsIn(before).map((item) => [item.code, item]));
        // The folders an item leaves or joins are the only ones to write
        const touched = new Set();
        for (const item of changes) {
          if (list.has(item.code)) touched.add(folderId(list.get(item.code).category));
          touched.add(folderId(item.category));
          list.set(item.code, item);
        }
        const after = new Map(buildFolders([...list.values()].sort((a, b) => a.order - b.order))
          .map(({ id, ...data }) => [id, data]));
        for (const id of touched) {
          if (after.has(id)) transaction.set(folder(id), after.get(id));
          else transaction.delete(folder(id));
        }
        marked.forEach((snapshot, at) => {
          if (!snapshot.exists()) transaction.set(markers[at], { items: list.size });
        });
      });
    },
    deleteItem: ({ code, category }) =>
      store.runTransaction(database, async (transaction) => {
        removeFrom(transaction, await transaction.get(store.doc(database, "folders", folderId(category))), code);
      }),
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
    watchRollover: (callback, onError) =>
      watchList("levels", (list) => callback(list.find((entry) => entry.id === "rollover")), onError),
    saveRollover: (rollover) => saveEntry("levels", { ...rollover, id: "rollover" }),
    watchRequirements: (callback, onError) => watchList("requirements", callback, onError),
    saveRequirement: (entry) => saveEntry("requirements", entry),
    addRequirements: (list) => saveEntries("requirements", list),
    deleteRequirement: (id) => deleteEntry("requirements", id),
    watchReturnRules: (callback, onError) => watchList("returns", callback, onError),
    saveReturnRule: (entry) => saveEntry("returns", entry),
    deleteReturnRule: (id) => deleteEntry("returns", id),
    // A cadet is filed under their student ID. "previous" is where an existing one is filed now; if that
    // differs, the record and its history move to the new ID.
    async saveCadet(cadet, previous) {
      const to = store.doc(database, "cadets", cadet.studentId);
      if (previous === cadet.studentId) return store.setDoc(to, cadet);
      if ((await store.getDocFromServer(to)).exists()) throw Object.assign(new Error("ID taken"), { code: "id-taken" });
      if (!previous) return store.setDoc(to, cadet);
      const history = (await store.getDocsFromServer(
        store.query(store.collection(database, "movements"), store.where("cadet", "==", previous)))).docs;
      // The new record is written first and the old one removed last, within as few writes as allowed
      let batch = store.writeBatch(database);
      batch.set(to, cadet);
      for (const [at, movement] of history.entries()) {
        batch.update(movement.ref, { cadet: cadet.studentId });
        if (at % 400 === 399) {
          await batch.commit();
          batch = store.writeBatch(database);
        }
      }
      batch.delete(store.doc(database, "cadets", previous));
      return batch.commit();
    },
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
    // Sets an item's count to what was found on the shelf. The old count is read as part of the save,
    // so the history says what it really was even if someone else saved in the meantime.
    saveRecount({ item, counted, note }) {
      return store.runTransaction(database, async (transaction) => {
        const folder = folderRecord(item);
        const from = (await transaction.get(folder)).data().onHand[item] ?? 0;
        transaction.set(store.doc(store.collection(database, "movements")), {
          item, type: "recount", quantity: counted - from, from, to: counted, note: note || recountNote(from, counted),
          by: session.currentUser.uid, byName: staffName, at: store.serverTimestamp()
        });
        transaction.update(folder, new store.FieldPath("onHand", item), counted);
      });
    },
    // Takes a movement out of the history and undoes what it did to the counts, all at once. A copy is
    // kept with who deleted it, which also stops two people undoing the same one.
    deleteMovement({ id, cursor }) {
      const movement = cursor.data();
      const batch = store.writeBatch(database);
      batch.set(store.doc(database, "deleted", id),
        { ...movement, deletedBy: session.currentUser.uid, deletedAt: store.serverTimestamp() });
      batch.delete(store.doc(database, "movements", id));
      const change = reversal(movement);
      if (change.onHand || change.unserviceable) {
        batch.update(folderRecord(movement.item), ...countUpdate(movement.item, change));
      }
      return batch.commit();
    },
    async saveImport(inventory) {
      for (const writes of importBatches(inventory)) await commit(writes);
    }
  };
}
