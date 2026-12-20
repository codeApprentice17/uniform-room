import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { planCadets, planStock, shortfall } from "../src/data/bulk.js";
import { parseCsv } from "../src/data/csv.js";

const [stockSample, cadetSample] = [...readFileSync(new URL("../IMPORTING.md", import.meta.url), "utf8")
  .matchAll(/```csv\n([\s\S]*?)```/g)].map((match) => match[1]);

test("reads quoted cells and either kind of line ending", () => {
  assert.deepEqual(parseCsv('\uFEFFa,"b, ""c""\r\nd"\r\n1,\r\n'), [["a", 'b, "c"\nd'], ["1", ""]]);
});

test("the samples in the documentation import without errors", () => {
  const stock = planStock(stockSample, []);
  assert.deepEqual([stock.errors, stock.added], [[], 3]);
  const cadets = planCadets(cadetSample, [], stock.changes);
  assert.deepEqual([cadets.errors, cadets.added], [[], 3]);
  assert.deepEqual(cadets.changes[0].holdings, [{ item: "DEMO 0001", quantity: 2 }, { item: "DEMO 0002", quantity: 1 }]);
  assert.equal(cadets.changes[1].cadet.asLevel, "AS300");
});

test("importing the same file again changes nothing in stock", () => {
  const { changes } = planStock(stockSample, []);
  assert.deepEqual(planStock(stockSample, changes).changes, []);
});

test("blank cells keep what is saved, and an older cadet is matched by name", () => {
  const cadets = [{ id: "abc", name: "Test, Al", classYear: 2027, branch: "Air Force", sizes: { Boots: "9" } }];
  const header = "Student ID,Name,Class year,Branch,AS level,Sizes,Current holdings\n";
  const [change] = planCadets(`${header}T1,"test, al",,,,PT shirt=M,`, cadets, []).changes;
  assert.equal(change.previous, "abc");
  assert.deepEqual([change.cadet.classYear, change.cadet.sizes], [2027, { Boots: "9", "PT shirt": "M" }]);
});

test("names the rows that are wrong", () => {
  const stock = planStock("Barcode,Item,Category,On hand,Unserviceable,Status\nX 1,,,two,0,\n", []);
  assert.match(stock.errors.join(" "), /Row 2: On hand/);
  assert.match(stock.errors.join(" "), /Row 2: a new item/);
  assert.throws(() => planStock("Barcode\n1", []), /missing these columns/);
});

test("only what a cadet does not already show is recorded", () => {
  const wanted = [{ item: "A", quantity: 2 }, { item: "B", quantity: 1 }];
  assert.deepEqual(shortfall(wanted, [{ item: "A", quantity: 1 }, { item: "B", quantity: 3 }]), [{ item: "A", quantity: 1 }]);
});
