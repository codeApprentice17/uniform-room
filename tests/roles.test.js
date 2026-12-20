import assert from "node:assert/strict";
import { test } from "node:test";
import { itemProblem } from "../src/data/item-edit.js";
import { canSignIn, inviteProblem, isAdmin, roleOf } from "../src/data/roles.js";

test("an older staff entry is staff, and a removed one cannot sign in", () => {
  assert.equal(roleOf({ name: "Sam" }), "staff");
  assert.equal(roleOf(undefined), null);
  assert.ok(canSignIn("owner") && canSignIn("admin") && canSignIn("staff"));
  assert.ok(isAdmin("owner") && isAdmin("admin") && !isAdmin("staff"));
  assert.ok(!canSignIn("removed") && !canSignIn(null));
});

test("invites need a name and a new email address, and can bring back someone removed", () => {
  const staff = [{ email: "a@example.test", role: "staff" }, { email: "b@example.test", role: "removed" }];
  assert.match(inviteProblem({ name: "", email: "c@example.test" }, staff), /name/);
  assert.match(inviteProblem({ name: "C", email: "nope" }, staff), /email/);
  assert.match(inviteProblem({ name: "A", email: "A@example.test" }, staff), /already/);
  assert.equal(inviteProblem({ name: "B", email: "b@example.test" }, staff), "");
});

test("an item needs its details and a barcode of its own", () => {
  const items = [{ code: "OCP 0001" }];
  const item = { code: "NEW 1", name: "Belt", category: "Belts", onHand: 0, unserviceable: 0 };
  assert.equal(itemProblem(item, items), "");
  assert.match(itemProblem({ ...item, code: "ocp 0001" }, items), /already/);
  assert.equal(itemProblem({ ...item, code: "OCP 0001" }, items, items[0]), "");
  assert.match(itemProblem({ ...item, onHand: 1.5 }, items), /whole/);
});
