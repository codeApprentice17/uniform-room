// There is one admin, who can change anything. Staff log transactions and can read the rest.
// The security rules enforce this; the app only decides what to show.

// An entry on the staff list from before there were roles is an ordinary staff member
export const roleOf = (entry) => (entry ? entry.role ?? "staff" : null);
export const canSignIn = (role) => role === "admin" || role === "staff";

export const findByEmail = (staff, email) =>
  staff.find((person) => person.email?.toLowerCase() === email.trim().toLowerCase());

export function inviteProblem({ name, email }, staff) {
  if (!name) return "Enter their name.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "Enter their email address.";
  const found = findByEmail(staff, email);
  return found && canSignIn(roleOf(found)) ? "That email address is already on the staff list." : "";
}
