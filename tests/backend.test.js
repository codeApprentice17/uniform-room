import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

// The database code loads Firebase from the web, so it cannot be run here. Its names are checked instead.
test("the database code provides everything the pages ask it for", () => {
  const provided = read("cloud/firebase.js");
  const asked = new Set(
    readdirSync(new URL("../src/pages", import.meta.url))
      .flatMap((file) => [...read(`pages/${file}`).matchAll(/\bbackend\.(\w+)/g)].map((match) => match[1]))
  );
  assert.ok(asked.has("watchItems"));
  for (const name of asked) {
    assert.match(provided, new RegExp(`^ {4}(async )?${name}[:(]`, "m"), `firebase.js has no ${name}`);
  }
});
