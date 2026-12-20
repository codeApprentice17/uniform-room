import { test } from "node:test";
import assert from "node:assert/strict";
import { importBatches } from "../src/data/records.js";

const items = Array.from({ length: 600 }, (_, n) => ({ code: `BLU ${n}`, name: "Belt", category: "Belts" }));

test("writes the history in batches the database accepts, then the stock and setup together", () => {
  const many = Array.from({ length: 600 }, (_, n) => ({ item: `BLU ${n}`, type: "opening", quantity: 3 }));
  const batches = importBatches({ items, movements: many });
  assert.deepEqual(batches.map((batch) => batch.length), [500, 100, 3]);
  assert.deepEqual(batches[0][0].path, ["movements", "opening-BLU 0"]);
  assert.deepEqual(batches[2].map((write) => write.path.join("/")), ["folders/Belts", "meta/folders", "meta/setup"]);
  assert.equal(batches[2][0].data.onHand["BLU 599"], 3);
});
