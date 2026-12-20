// Stock is stored as one record for each category, so that opening the app reads about 40 records
// instead of one for every item. A folder keeps what an item is apart from its counts, which lets
// the security rules allow the counts to change and nothing else.

// A record's name in the database cannot hold "/"
export const folderId = (category) => category.replaceAll("/", "-") || "Uncategorized";

// From a list of items with their counts to the records that are stored
export function buildFolders(list) {
  const folders = new Map();
  for (const { code, name, category, onHand, unserviceable, order } of list) {
    const id = folderId(category);
    if (!folders.has(id)) folders.set(id, { id, name: category, order, items: {}, onHand: {}, unserviceable: {} });
    const folder = folders.get(id);
    folder.order = Math.min(folder.order, order);
    folder.items[code] = { name, order };
    folder.onHand[code] = onHand;
    folder.unserviceable[code] = unserviceable;
  }
  return [...folders.values()];
}

// And back to a list of items, in the workbook's order
export function itemsIn(folders) {
  return folders
    .flatMap((folder) => Object.entries(folder.items).map(([code, { name, order }]) => ({
      code,
      name,
      category: folder.name,
      onHand: folder.onHand[code] ?? 0,
      unserviceable: folder.unserviceable[code] ?? 0,
      order
    })))
    .sort((a, b) => a.order - b.order);
}

// The outer folders on the stock screen. They are worked out from the category's name and not stored.
// The first that matches wins.
const GROUPS = [
  ["Ranks and insignia", /ranks|patches|pins|ribbons/i],
  ["OCP", /ocp/i],
  ["PT gear and polos", /ptg|polo/i],
  ["Blues", /service|blues|flight cap|jacket|low quarter/i],
  ["Other", /(?:)/]
];

// [{ name, folders: [{ name, count, needsCount }] }] for the groups that have anything in them
export function folderTree(list) {
  const folders = new Map();
  for (const { category, onHand } of list) {
    const folder = folders.get(category) ?? { name: category, count: 0, needsCount: 0 };
    folder.count += 1;
    if (onHand < 0) folder.needsCount += 1;
    folders.set(category, folder);
  }
  return GROUPS
    .map(([name]) => ({ name, folders: [...folders.values()].filter((folder) => groupOf(folder.name) === name) }))
    .filter((group) => group.folders.length > 0);
}

export const groupOf = (category) => GROUPS.find(([, pattern]) => pattern.test(category))[0];
