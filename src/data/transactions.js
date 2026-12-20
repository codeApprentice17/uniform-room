// Logging items in and out: what each kind of transaction does to the counts and to a cadet

export const TYPES = {
  issue: { label: "Issue", cadet: "required", onHand: -1, unserviceable: 0, held: 1 },
  return: { label: "Return", cadet: "required", onHand: 1, unserviceable: 0, held: -1 },
  // Something handed out before the app was used: the cadet has it, and the stock count already allows for it
  existing: { label: "Already has", cadet: "required", onHand: 0, unserviceable: 0, held: 1 },
  receive: { label: "Receive shipment", cadet: "none", onHand: 1, unserviceable: 0, held: 0 },
  // As in the workbook, unserviceable items are counted apart and leave the usable count alone
  unserviceable: { label: "Unserviceable", cadet: "optional", onHand: 0, unserviceable: 1, held: -1 },
  // A count of what is on the shelf. Its quantity is how far it moved the stock, so it can be below zero.
  recount: { label: "Recount", cadet: "none", onHand: 1, unserviceable: 0, held: 0 }
};

export const recountNote = (from, to) => `Recount: old ${from}, new ${to}`;

// What deleting a movement does to the counts: the opposite of what saving it did
export function reversal({ type, quantity }) {
  const { onHand, unserviceable } = TYPES[type];
  return { onHand: 0 - onHand * quantity, unserviceable: 0 - unserviceable * quantity };
}

// The most items one save may hold, which keeps it within one batched write
export const MAX_LINES = 200;

// Scanners and people differ over asterisks, capitals and spaces
const tidy = (code) => code.replace(/\*/g, "").trim().replace(/\s+/g, " ").toUpperCase();

export const findByCode = (items, code) => items.find((item) => tidy(item.code) === tidy(code));

// Lines are [{ item, quantity }]. A quantity of zero or less takes the line away.
export function changeQuantity(lines, code, by) {
  const found = lines.find((line) => line.item === code);
  if (!found) return by > 0 ? [...lines, { item: code, quantity: by }] : lines;
  return lines
    .map((line) => (line === found ? { ...line, quantity: line.quantity + by } : line))
    .filter((line) => line.quantity > 0);
}

// Returns why the transaction cannot be saved, or "" if it can
export function problem({ type, cadet, lines }) {
  if (!TYPES[type]) return "Choose what you are doing.";
  if (TYPES[type].cadet === "required" && !cadet) return "Choose the cadet.";
  if (lines.length === 0) return "Add at least one item.";
  if (lines.length > MAX_LINES) return `Save at most ${MAX_LINES} different items at a time.`;
  return "";
}

// What is saved: one movement for each line, and how much each item's counts change
export function records({ type, cadet, note = "", lines }) {
  const effect = TYPES[type];
  const who = effect.cadet !== "none" && cadet ? { cadet } : {};
  const why = note.trim() ? { note: note.trim() } : {};
  return lines.map(({ item, quantity }) => ({
    movement: { item, type, quantity, ...who, ...why },
    change: { onHand: effect.onHand * quantity, unserviceable: effect.unserviceable * quantity }
  }));
}

// What a cadet has now, from their movements: [{ item, quantity }]. Returning something issued before
// the app was used would go below zero, so only what is still held is listed.
export function holdings(movements) {
  const held = new Map();
  for (const { item, type, quantity } of movements) {
    held.set(item, (held.get(item) ?? 0) + (TYPES[type]?.held ?? 0) * quantity);
  }
  return [...held].filter(([, quantity]) => quantity > 0).map(([item, quantity]) => ({ item, quantity }));
}
