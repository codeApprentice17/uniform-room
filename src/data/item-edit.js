import { findByCode } from "./transactions.js";

// Why an item typed by the admin cannot be saved, or "". "original" is the item being edited, if any.
export function itemProblem({ code, name, category, onHand, unserviceable }, items, original) {
  if (!code) return "Enter the barcode.";
  if (!original && findByCode(items, code)) return "Another item already has that barcode.";
  if (!name) return "Enter the item's name.";
  if (!category) return "Enter a category.";
  if (!Number.isInteger(onHand) || !Number.isInteger(unserviceable) || unserviceable < 0) return "Enter the counts as whole numbers.";
  return "";
}
