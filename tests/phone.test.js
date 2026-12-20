import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the script and the stylesheet agree on what a phone is", () => {
  const script = readFileSync("src/pages/session.js", "utf8").match(/matchMedia\("([^"]+)"\)/)[1];
  assert.ok(readFileSync("styles.css", "utf8").includes(`@media ${script} {`));
});
