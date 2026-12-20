// What an import writes to the database, and how it is split up
import { buildFolders } from "./folders.js";
import { stockList } from "./stock.js";

// The most one batched write may hold
const BATCH = 500;

// The folders and the record that they are in place
export function folderWrites(list) {
  return [
    ...buildFolders(list).map(({ id, ...data }) => ({ path: ["folders", id], data })),
    { path: ["meta", "folders"], data: { items: list.length } }
  ];
}

// Returns batches of { path, data }. The stock and the setup record go last, together, so that an
// import that stops part way can be run again.
export function importBatches(inventory) {
  // Named after the item, so running the import again overwrites rather than adds twice
  const writes = inventory.movements.map((movement) => ({
    path: ["movements", `${movement.type}-${movement.item}`],
    data: movement
  }));
  const batches = [];
  for (let at = 0; at < writes.length; at += BATCH) batches.push(writes.slice(at, at + BATCH));
  const list = stockList(inventory).map((item, order) => ({ ...item, order }));
  batches.push([...folderWrites(list), { path: ["meta", "setup"], data: { items: inventory.items.length } }]);
  return batches;
}
