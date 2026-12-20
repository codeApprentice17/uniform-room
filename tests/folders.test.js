import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFolders, folderTree, groupOf, itemsIn } from "../src/data/folders.js";

const item = (code, category, onHand, order) => ({ code, name: `Test ${code}`, category, onHand, unserviceable: 0, order });
const list = [item("A 1", "OCP Covers", 2, 0), item("B 1", "Pins/Cords/Ties", -1, 1), item("A 2", "OCP Covers", 0, 2)];

test("stock put into folders comes back as it was", () => {
  const folders = buildFolders(list);
  assert.deepEqual(folders.map((folder) => folder.id), ["OCP Covers", "Pins-Cords-Ties"]);
  assert.deepEqual(itemsIn(folders), list);
});

test("categories are grouped for the stock screen, with what needs counting", () => {
  assert.deepEqual(folderTree(list), [
    { name: "Ranks and insignia", folders: [{ name: "Pins/Cords/Ties", count: 1, needsCount: 1 }] },
    { name: "OCP", folders: [{ name: "OCP Covers", count: 2, needsCount: 0 }] }
  ]);
  assert.equal(groupOf("OCP Velcro Ranks"), "Ranks and insignia");
  assert.equal(groupOf("Womens Flight Caps"), "Blues");
  assert.equal(groupOf("FDUs"), "Other");
});
