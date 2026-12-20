import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { importWorkbook } from "../src/data/import.js";

// Just enough of a zip for the reader, which does not check checksums
function zip(files) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = deflateRawSync(content);
    const local = Buffer.alloc(30);
    local.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    parts.push(local, Buffer.from(name), data);
    directory.push(entry, Buffer.from(name));
    offset += 30 + name.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...directory, end]);
}

const sheet = (rows) => `<worksheet><sheetData>${rows.map((cells, r) => `<row>${cells.map((value, c) =>
  value === "" ? `<c r="${"ABCDE"[c]}${r + 1}" s="1"/>`
    : `<c r="${"ABCDE"[c]}${r + 1}" t="inlineStr"><is><t>${value}</t></is></c>`).join("")}</row>`).join("")}</sheetData></worksheet>`;

const workbook = zip({
  "xl/workbook.xml": '<workbook><sheets><sheet name="Item Numbers" r:id="a"/><sheet name="InputsOutputs" r:id="b"/></sheets></workbook>',
  "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="a" Target="worksheets/sheet1.xml"/><Relationship Id="b" Target="worksheets/sheet2.xml"/></Relationships>',
  "xl/worksheets/sheet1.xml": sheet([
    ["", "Item Name", "Barcode", "Item Location", "Category"],
    ["OCP 0001", "Blouse S &amp; R", "", "", "Blouses"],
    ["OCP 0002", "Blouse M R", "", "", ""]
  ]),
  "xl/worksheets/sheet2.xml": sheet([
    ["REF", "REF #", "Item Name", "Type", "Quantity"],
    ["INVENTORY", "OCP 0001", "", "Input", "4"],
    ["INVENTORY", "ocp 0001 ", "", "Input", "1"],
    ["ANONYMIZED", "OCP 0001", "", "Output", "2"],
    ["ANONYMIZED", "OCP 0001", "", "Unserviceable", "1"],
    ["ANONYMIZED", "OCP 9999", "", "Input", "1"]
  ])
});

test("imports items with their category and opening stock", async () => {
  assert.deepEqual(await importWorkbook(workbook), {
    items: [
      { code: "OCP 0001", name: "Blouse S & R", category: "Blouses" },
      { code: "OCP 0002", name: "Blouse M R", category: "Blouses" }
    ],
    movements: [
      { item: "OCP 0001", type: "opening", quantity: 3 },
      { item: "OCP 0001", type: "unserviceable", quantity: 1 }
    ],
    skipped: 1
  });
});

test("says so when the file is not a workbook", async () => {
  await assert.rejects(importWorkbook(Buffer.from("name,quantity\nbelt,1\n")), /not an \.xlsx file/);
});
