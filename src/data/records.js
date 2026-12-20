// What an import writes to the database, and how it is split up
import { stockList } from "./stock.js";

// The most one batched write may hold
const BATCH = 500;

// Returns batches of { path, data }. The setup record goes last, on its own, so that an import
// that stops part way can be run again.
export function importBatches(inventory) {
  const writes = [
    ...stockList(inventory).map((item, order) => ({ path: ["items", item.code], data: { ...item, order } })),
    // Named after the item, so running the import again overwrites rather than adds twice
    ...inventory.movements.map((movement) => ({
      path: ["movements", `${movement.type}-${movement.item}`],
      data: movement
    }))
  ];
  const batches = [];
  for (let at = 0; at < writes.length; at += BATCH) batches.push(writes.slice(at, at + BATCH));
  batches.push([{ path: ["meta", "setup"], data: { items: inventory.items.length } }]);
  return batches;
}
