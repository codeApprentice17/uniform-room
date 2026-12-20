// Works out what a bulk import would change, and what is wrong with the file, before anything is saved
import { BRANCHES, SIZES } from "./cadets.js";
import { readTable } from "./csv.js";
import { LEVELS } from "./requirements.js";
import { findByCode } from "./transactions.js";

export const STOCK_COLUMNS = ["Barcode", "Item", "Category", "On hand", "Unserviceable", "Status"];
export const CADET_COLUMNS = ["Student ID", "Name", "Class year", "Branch", "AS level", "Sizes", "Current holdings"];

const same = (a, b) => a.toLowerCase() === b.toLowerCase();
// A blank cell is null; anything but a whole number is NaN
const whole = (text) => (text === "" ? null : /^-?\d+$/.test(text) ? Number(text) : NaN);
const list = (text) => text.split(";").map((part) => part.trim()).filter(Boolean);

// Items are matched by barcode. A blank cell leaves what is there, and Status is worked out from the
// count, so what the file says there is not read.
export function planStock(text, items) {
  const changes = [];
  const errors = [];
  const seen = new Set();
  let added = 0;
  let order = items.reduce((most, item) => Math.max(most, item.order), -1);
  for (const { row, values } of readTable(text, STOCK_COLUMNS)) {
    const fail = (why) => errors.push(`Row ${row}: ${why}`);
    const code = values.Barcode.replace(/\*/g, "").trim();
    if (!code) {
      fail("no barcode.");
      continue;
    }
    const known = findByCode(items, code);
    const key = (known?.code ?? code).toUpperCase();
    if (seen.has(key)) fail(`${code} is in the file twice.`);
    seen.add(key);
    const onHand = whole(values["On hand"]);
    const unserviceable = whole(values.Unserviceable);
    if (Number.isNaN(onHand)) fail("On hand is not a whole number.");
    if (Number.isNaN(unserviceable) || unserviceable < 0) fail("Unserviceable is not a whole number.");
    const item = {
      code: known?.code ?? code,
      name: values.Item || known?.name,
      category: values.Category || known?.category,
      onHand: onHand ?? known?.onHand ?? 0,
      unserviceable: unserviceable ?? known?.unserviceable ?? 0,
      order: known?.order ?? ++order
    };
    if (!item.name || !item.category) {
      fail("a new item needs an Item name and a Category.");
      continue;
    }
    if (!known) added++;
    if (!known || ["name", "category", "onHand", "unserviceable"].some((field) => item[field] !== known[field])) changes.push(item);
  }
  return { changes, errors, added, updated: changes.length - added };
}

// "Flight cap=7 1/4; Service coat=40R"
function readSizes(text, fail) {
  const sizes = {};
  for (const part of list(text)) {
    const [name, ...rest] = part.split("=");
    const known = SIZES.find((size) => same(size, name.trim()));
    if (!known || !rest.join("=").trim()) fail(`"${part}" is not a size written as Name=value.`);
    else sizes[known] = rest.join("=").trim();
  }
  return sizes;
}

// "OCP 0001 x2; BLU 0003": a barcode, with how many if more than one
function readHoldings(text, items, fail) {
  const lines = new Map();
  for (const part of list(text)) {
    const [, code, count = "1"] = /^(.*?)(?:\s+[x×]\s*(\d+))?$/i.exec(part);
    const item = findByCode(items, code);
    if (!item) fail(`no item has the barcode ${code}.`);
    else lines.set(item.code, (lines.get(item.code) ?? 0) + Number(count));
  }
  return [...lines].map(([item, quantity]) => ({ item, quantity }));
}

// Cadets are matched by student ID, or by name for one saved before IDs were kept. A blank cell leaves
// what is there. Returns [{ cadet, previous, holdings }], "previous" being where the cadet is filed now.
export function planCadets(text, cadets, items) {
  const changes = [];
  const errors = [];
  const seen = new Set();
  let added = 0;
  for (const { row, values } of readTable(text, CADET_COLUMNS)) {
    const fail = (why) => errors.push(`Row ${row}: ${why}`);
    const studentId = values["Student ID"];
    if (!/^[A-Za-z0-9-]{1,30}$/.test(studentId)) {
      fail("Student ID must be letters, numbers and dashes.");
      continue;
    }
    if (seen.has(studentId)) fail(`${studentId} is in the file twice.`);
    seen.add(studentId);
    const known = cadets.find((cadet) => cadet.id === studentId)
      ?? cadets.find((cadet) => !cadet.studentId && values.Name && same(cadet.name, values.Name));
    const year = whole(values["Class year"]);
    if (year !== null && !(year >= 2000 && year <= 2100)) fail("Class year must be a year such as 2028.");
    const branch = values.Branch && BRANCHES.find((name) => same(name, values.Branch));
    if (values.Branch && !branch) fail(`Branch must be ${BRANCHES.join(" or ")}.`);
    const level = values["AS level"] && LEVELS.find((name) => same(name, values["AS level"]) || name.slice(2) === values["AS level"]);
    if (values["AS level"] && !level) fail(`AS level must be one of ${LEVELS.join(", ")}.`);
    const { id, ...before } = known ?? {};
    const cadet = {
      leftOn: "",
      ...before,
      studentId,
      name: values.Name || before.name,
      classYear: year ?? before.classYear ?? 0,
      branch: branch || before.branch,
      asLevel: level || before.asLevel || "",
      sizes: { ...before.sizes, ...readSizes(values.Sizes, fail) }
    };
    if (!cadet.name || !cadet.branch) fail("a new cadet needs a Name and a Branch.");
    if (!known) added++;
    changes.push({ cadet, previous: id, holdings: readHoldings(values["Current holdings"], items, fail) });
  }
  return { changes, errors, added, updated: changes.length - added };
}

// What has to be recorded so that the cadet holds at least what the file says. Nothing is taken away,
// so running an import again adds nothing.
export function shortfall(wanted, held) {
  const now = new Map(held.map((line) => [line.item, line.quantity]));
  return wanted
    .map(({ item, quantity }) => ({ item, quantity: quantity - (now.get(item) ?? 0) }))
    .filter((line) => line.quantity > 0);
}
