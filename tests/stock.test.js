import { test } from "node:test";
import assert from "node:assert/strict";
import { filterStock, status, stockList } from "../src/data/stock.js";

const list = stockList({
  items: [
    { code: "BLU 0001", name: "Belt 46", category: "Belts" },
    { code: "BLU 0002", name: "Belt 52", category: "Belts" },
    { code: "OCP 0001", name: "OCP Blouse XS", category: "Blouses" }
  ],
  movements: [
    { item: "BLU 0001", type: "opening", quantity: 4 },
    { item: "BLU 0002", type: "opening", quantity: -2 },
    { item: "BLU 0001", type: "unserviceable", quantity: 1 }
  ]
});

const codes = (filter) => filterStock(list, filter).map((item) => item.code);

test("adds up stock and flags impossible counts", () => {
  assert.deepEqual(list.map((item) => [item.onHand, item.unserviceable, status(item)]), [
    [4, 1, "In stock"],
    [-2, 0, "Needs count"],
    [0, 0, "Out of stock"]
  ]);
});

test("finds an item by scanned barcode or by words", () => {
  assert.deepEqual(codes({ search: "*BLU 0002*" }), ["BLU 0002"]);
  assert.deepEqual(codes({ search: "blouse xs" }), ["OCP 0001"]);
  assert.deepEqual(codes({ category: "Belts", state: "In stock" }), ["BLU 0001"]);
});
