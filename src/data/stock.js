// Stock is worked out from movements, never typed in as a total.

export function stockList({ items, movements }) {
  const totals = new Map(items.map((item) => [item.code, { ...item, onHand: 0, unserviceable: 0 }]));
  for (const { item, type, quantity } of movements) {
    const total = totals.get(item);
    if (!total) continue;
    if (type === "opening") total.onHand += quantity;
    else if (type === "unserviceable") total.unserviceable += quantity;
  }
  return [...totals.values()];
}

// A count below zero cannot be true, so it is called out for a recount
export function status({ onHand }) {
  if (onHand < 0) return "Needs count";
  return onHand === 0 ? "Out of stock" : "In stock";
}

export function filterStock(list, { search = "", category = "", state = "" } = {}) {
  // A scanner types the barcode, sometimes with the asterisks that mark its start and end
  const words = search.replace(/\*/g, "").toLowerCase().split(/\s+/).filter(Boolean);
  const exact = words.join(" ");
  const scanned = list.filter((item) => item.code.toLowerCase() === exact);
  const found = scanned.length
    ? scanned
    : list.filter((item) => words.every((word) => `${item.code} ${item.name}`.toLowerCase().includes(word)));
  return found.filter(
    (item) => (!category || item.category === category) && (!state || status(item) === state)
  );
}
