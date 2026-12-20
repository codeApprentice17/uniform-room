// Turns the barcode workbook into items and opening stock. Cadet names and notes are not read in.
import { readSheets } from "./xlsx.js";

export async function importWorkbook(buffer) {
  const sheets = await readSheets(buffer, ["Item Numbers", "InputsOutputs"]);
  return buildInventory(sheets["Item Numbers"], sheets.InputsOutputs);
}

const inOrder = (rows) => [...rows].sort(([a], [b]) => a - b).filter(([row]) => row > 1);

export function buildInventory(itemRows, logRows) {
  const items = new Map();
  let category = "";
  for (const [, cells] of inOrder(itemRows)) {
    // A category is written only on the first item of its group
    category = cells.E?.trim() || category;
    const code = cells.A?.trim();
    const name = cells.B?.trim();
    if (code && name) items.set(code, { code, name, category });
  }

  // The log adds up the same way the workbook's own Master Inventory sheet does
  // Like the workbook, it ignores capitals: "ocp 0001" is the same barcode as "OCP 0001"
  const codes = new Map([...items.keys()].map((code) => [code.toUpperCase(), code]));
  const totals = new Map();
  let skipped = 0;
  for (const [, cells] of inOrder(logRows)) {
    const typed = cells.B?.trim();
    if (!typed) continue;
    const code = codes.get(typed.toUpperCase());
    const quantity = Number(cells.E ?? 0);
    if (!code || !Number.isFinite(quantity)) {
      skipped++;
      continue;
    }
    const total = totals.get(code) ?? { onHand: 0, unserviceable: 0 };
    if (cells.D === "Input") total.onHand += quantity;
    else if (cells.D === "Output") total.onHand -= quantity;
    else if (cells.D === "Unserviceable") total.unserviceable += quantity;
    else skipped++;
    totals.set(code, total);
  }

  const movements = [];
  for (const [item, { onHand, unserviceable }] of totals) {
    if (onHand) movements.push({ item, type: "opening", quantity: onHand });
    if (unserviceable) movements.push({ item, type: "unserviceable", quantity: unserviceable });
  }
  return { items: [...items.values()], movements, skipped };
}
