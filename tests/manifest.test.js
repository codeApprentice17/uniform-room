import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("every icon the app names is there", () => {
  const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
  const page = readFileSync("index.html", "utf8");
  const named = [...manifest.icons.map((icon) => icon.src), ...[...page.matchAll(/href="([^"]+\.png)"/g)].map((match) => match[1])];
  assert.deepEqual(named.filter((file) => !existsSync(file)), []);
});
