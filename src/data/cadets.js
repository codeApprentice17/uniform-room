export const BRANCHES = ["Air Force", "Space Force"];

export const SIZES = [
  "Flight cap", "Service coat", "Blues shirt", "Blues pants or skirt", "Low quarters",
  "OCP cap", "OCP blouse", "OCP pants", "Boots", "PT shirt", "PT shorts"
];

// A cadet is filed under their student ID. Ones added before IDs were kept show without it until it is
// filled in.
export const cadetLabel = ({ name, classYear, branch, studentId }) =>
  `${name} (${classYear}, ${branch}${studentId ? `, ID ${studentId}` : ""})`;

// "editing" is the cadet being changed, if any
export function cadetProblem({ name, studentId }, cadets, editing) {
  if (!name) return "Enter the cadet's name.";
  if (!/^[A-Za-z0-9-]{1,30}$/.test(studentId)) return "Enter the student ID, using only letters, numbers and dashes.";
  const other = cadets.find((cadet) => cadet.id !== editing?.id && (cadet.studentId ?? cadet.id) === studentId);
  return other ? `${other.name} already has that student ID.` : "";
}

export function findCadets(cadets, search) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return cadets
    .filter((cadet) => words.every((word) => cadetLabel(cadet).toLowerCase().includes(word)))
    .sort((a, b) => a.name.localeCompare(b.name));
}
