import { test } from "node:test";
import assert from "node:assert/strict";
import { importBatches } from "../src/data/records.js";

const items = Array.from({ length: 600 }, (_, n) => ({ code: `BLU ${n}`, name: "Belt", category: "Belts" }));
const movements = [{ item: "BLU 0", type: "opening", quantity: 3 }];

test("writes items with their totals, in batches the database accepts, and marks setup last", () => {
  const batches = importBatches({ items, movements });
  assert.deepEqual(batches.map((batch) => batch.length), [500, 101, 1]);
  assert.deepEqual(batches[0][0], {
    path: ["items", "BLU 0"],
    data: { ...items[0], onHand: 3, unserviceable: 0, order: 0 }
  });
  assert.deepEqual(batches[1].at(-1).path, ["movements", "opening-BLU 0"]);
  assert.deepEqual(batches[2][0].path, ["meta", "setup"]);
});
