// Kept in this browser for now. The private shared database will replace this file.
const KEY = "uniform-room.inventory";

export function loadInventory() {
  return JSON.parse(localStorage.getItem(KEY) ?? "null");
}

export function saveInventory(inventory) {
  localStorage.setItem(KEY, JSON.stringify(inventory));
}
