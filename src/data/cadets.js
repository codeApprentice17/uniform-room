export const BRANCHES = ["Air Force", "Space Force"];

export const SIZES = [
  "Flight cap", "Service coat", "Blues shirt", "Blues pants or skirt", "Low quarters",
  "OCP cap", "OCP blouse", "OCP pants", "Boots", "PT shirt", "PT shorts"
];

export const cadetLabel = ({ name, classYear, branch }) => `${name} (${classYear}, ${branch})`;

export function findCadets(cadets, search) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return cadets
    .filter((cadet) => words.every((word) => cadetLabel(cadet).toLowerCase().includes(word)))
    .sort((a, b) => a.name.localeCompare(b.name));
}
