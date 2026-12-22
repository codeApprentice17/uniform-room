import { test } from "node:test";
import assert from "node:assert/strict";
import { inPhoneBrowser } from "../src/ui/install.js";

const device = (navigator, installed = false) => ({ navigator, matchMedia: () => ({ matches: installed }) });
const IPHONE = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" };

test("only a phone or tablet in its browser is told how to install", () => {
  assert.equal(inPhoneBrowser(device(IPHONE)), "ios");
  assert.equal(inPhoneBrowser(device({ userAgent: "Mozilla/5.0 (Linux; Android 15) Mobile" })), "android");
  assert.equal(inPhoneBrowser(device({ userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 0 })), null);
  assert.equal(inPhoneBrowser(device(IPHONE, true)), null);
  assert.equal(inPhoneBrowser(device({ ...IPHONE, standalone: true })), null);
});
