import { test } from "node:test";
import assert from "node:assert/strict";
import { dayRange, filterHistory, historyRows } from "../src/data/history.js";
import { recountNote, records, reversal } from "../src/data/transactions.js";

const rows = historyRows([
  { id: "a1", item: "BLU 1", type: "issue", quantity: 2, cadet: "c1", byName: "Sam", note: "Size swap", at: new Date(2027, 0, 5, 23, 30) },
  { id: "a2", item: "BLU 1", type: "receive", quantity: 9, at: new Date(2027, 0, 8, 0, 10) },
  { id: "opening-BLU 1", item: "BLU 1", type: "opening", quantity: 4, at: new Date(2027, 0, 1) },
  { id: "unserviceable-BLU 1", item: "BLU 1", type: "unserviceable", quantity: 1, at: new Date(2027, 0, 1) }
], { items: [{ code: "BLU 1", name: "Belt" }], cadets: [{ id: "c1", name: "Test, Al" }] });

test("fills in names and leaves out the import's starting records", () => {
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].cadet, rows[0].item, rows[0].typeLabel, rows[0].by], ["Test, Al", "Belt", "Issue", "Sam"]);
});

test("filters by words, type and local day", () => {
  const found = (filter) => filterHistory(rows, filter).map((row) => row.quantity);
  assert.deepEqual(found({ search: "swap al" }), [2]);
  assert.deepEqual(found({ type: "receive" }), [9]);
  assert.deepEqual(found({ from: "2027-01-05", to: "2027-01-05" }), [2]);
  assert.deepEqual(found({ from: "2027-01-06" }), [9]);
});

test("a note is saved on each movement only when there is one", () => {
  const lines = [{ item: "A", quantity: 1 }];
  assert.equal(records({ type: "receive", note: "  Shipment  ", lines })[0].movement.note, "Shipment");
  assert.ok(!("note" in records({ type: "receive", note: " ", lines })[0].movement));
});

test("a day range runs from the start of the first day to the end of the last", () => {
  assert.deepEqual(dayRange({ from: "2027-01-31", to: "2027-01-31" }), { from: new Date(2027, 0, 31), before: new Date(2027, 1, 1) });
  assert.deepEqual(dayRange({}), { from: null, before: null });
});

test("deleting a transaction does the opposite of saving it", () => {
  for (const type of ["issue", "return", "existing", "receive", "unserviceable", "recount"]) {
    const [{ movement, change }] = records({ type, cadet: "c1", lines: [{ item: "A", quantity: 2 }] });
    assert.equal(change.onHand + reversal(movement).onHand, 0, type);
    assert.equal(change.unserviceable + reversal(movement).unserviceable, 0, type);
  }
  assert.deepEqual(reversal({ type: "recount", quantity: -3 }), { onHand: 3, unserviceable: 0 });
});

test("a recount's note gives the old and new counts", () => {
  assert.equal(recountNote(-2, 4), "Recount: old -2, new 4");
});
