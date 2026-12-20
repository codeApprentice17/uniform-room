import { findByEmail, inviteProblem, roleOf } from "../data/roles.js";
import { $, element } from "../ui/dom.js";

const ROLES = { owner: "Owner", admin: "Admin", staff: "Staff", removed: "Removed" };
const INVITE_ERRORS = {
  "auth/operation-not-allowed": "Invites need account sign-up turned on in the Firebase console.",
  "auth/admin-restricted-operation": "Invites need account sign-up turned on in the Firebase console."
};

export function createStaffView(backend) {
  let staff = [];
  let me = "";

  const report = (text) => ($("staff-message").textContent = text);

  async function act(doing, done, work) {
    report(doing);
    try {
      await work();
      report(done);
      return true;
    } catch (error) {
      console.warn(error);
      report(INVITE_ERRORS[error?.code] ?? "Could not do that. Check your connection and try again.");
      return false;
    }
  }

  const button = (text, onClick) => {
    const node = element("button", { type: "button", textContent: text });
    node.addEventListener("click", onClick);
    return node;
  };

  function actions(person) {
    const who = person.name || person.email || person.id;
    const role = roleOf(person);
    if (person.id === me) return [];
    if (role === "removed") {
      return [button("Restore", () => act("Restoring…", `${who} can sign in again.`, () => backend.setRole(person.id, "staff")))];
    }
    const other = role === "admin" ? "staff" : "admin";
    const list = [
      button(`Make ${other}`, () => {
        if (!confirm(`Make ${who} ${other === "admin" ? "an admin" : "staff"}?`)) return;
        act("Saving…", `${who} is now ${other === "admin" ? "an admin" : "staff"}.`, () => backend.setRole(person.id, other));
      }),
      button("Make owner", async () => {
        if (!confirm(`Make ${who} the owner? You will become an admin, and only they can undo it.`)) return;
        const done = await act("Handing over…", "Done.", () => backend.transferOwner(person.id));
        // Reloading shows what you can do now
        if (done) location.reload();
      }),
      button("Remove", () => {
        if (!confirm(`Remove ${who}? They lose all access at once.`)) return;
        act("Removing…", `${who} has been removed.`, () => backend.setRole(person.id, "removed"));
      })
    ];
    if (person.email) {
      list.unshift(button("Send password email", () =>
        act("Sending…", `Sent to ${person.email}.`, () => backend.resetPassword(person.email))));
    }
    return list;
  }

  function show() {
    const sorted = [...staff].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
    $("staff-rows").replaceChildren(...sorted.map((person) => element("tr", {},
      element("td", { textContent: (person.name ?? "") + (person.id === me ? " (you)" : "") }),
      element("td", { textContent: person.email ?? "" }),
      element("td", { textContent: ROLES[roleOf(person)] }),
      element("td", {}, ...actions(person)))));
  }

  $("invite-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const person = { name: $("invite-name").value.trim(), email: $("invite-email").value.trim().toLowerCase() };
    const wrong = inviteProblem(person, staff);
    if (wrong) return report(wrong);
    const removed = findByEmail(staff, person.email);
    const done = await act("Inviting…", `Invited ${person.email}. They have an email to set their password.`, async () => {
      if (removed) await backend.setRole(removed.id, "staff");
      else await backend.createStaff(person);
      await backend.resetPassword(person.email);
    });
    if (done) $("invite-form").reset();
  });

  return {
    setUser(id) {
      me = id;
      show();
    },
    setStaff(next) {
      staff = next;
      show();
    },
    reset() {
      $("invite-form").reset();
      report("");
    }
  };
}
