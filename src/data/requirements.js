// What cadets should have. Staff define the list in the app; nothing here names a particular uniform.

export const LEVELS = ["AS100", "AS150", "AS200", "AS250", "AS300", "AS400", "AS500"];

// A requirement is { name, quantity, categories, match, branches, levels }. No branches means every
// branch, and no levels means every AS level.
export const appliesTo = ({ branches, levels }, cadet) =>
  (branches.length === 0 || branches.includes(cadet.branch)) && (levels.length === 0 || levels.includes(cadet.asLevel));

// An item counts if it is in one of the categories and, where given, its name includes "match"
export const counts = ({ categories, match }, item) =>
  categories.includes(item.category) && item.name.toLowerCase().includes(match.trim().toLowerCase());

export const audience = ({ branches, levels }) =>
  `${branches.join(", ") || "All branches"}; ${levels.join(", ") || "all AS levels"}`;

// Starting points for staff to edit: one for each AS level and branch. They name no category, because
// what each one should count is for staff to choose.
export const samples = (branches) =>
  LEVELS.flatMap((level) => branches.map((branch) => ({
    id: `sample-${level}-${branch}`.toLowerCase().replaceAll(" ", "-"),
    name: `${level} ${branch} (sample)`,
    quantity: 1,
    categories: [],
    match: "",
    branches: [branch],
    levels: [level]
  })));

// One with no category yet cannot be met, so it is not held against anyone
export const ready = (requirement) => requirement.categories.length > 0;

export function problem({ name, quantity, categories }) {
  if (!name) return "Name the requirement.";
  if (!Number.isInteger(quantity) || quantity < 1) return "Enter how many are needed, as a whole number.";
  if (categories.length === 0) return "Choose at least one category that counts.";
  return "";
}

// Each requirement that applies to the cadet, with how many they have. "held" is what holdings() returns.
export function needs({ requirements, cadet, held, items }) {
  const byCode = new Map(items.map((item) => [item.code, item]));
  return requirements
    .filter((requirement) => ready(requirement) && appliesTo(requirement, cadet))
    .map((requirement) => {
      const has = held.reduce((sum, { item, quantity }) => {
        const found = byCode.get(item);
        return found && counts(requirement, found) ? sum + quantity : sum;
      }, 0);
      return { name: requirement.name, required: requirement.quantity, has, missing: Math.max(0, requirement.quantity - has) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
