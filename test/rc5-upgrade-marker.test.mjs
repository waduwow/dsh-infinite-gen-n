import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  clearStaleExtractedApps,
  clearUpgradeMarker,
  upgradeMarkerExists,
  upgradeMarkerPath,
} from "../lib/host-patch/official-update.js";

test("upgradeMarker lifecycle detects, clears marker and cleans stale extracted app dirs", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "genn-rc5-marker-"));
  try {
    const exe = path.join(root, "DeepSeek Harness.exe");
    const resDir = path.join(root, "resources");
    fs.mkdirSync(resDir, { recursive: true });
    fs.writeFileSync(exe, "", "utf8");

    const marker = upgradeMarkerPath(exe);
    assert.equal(upgradeMarkerExists(exe), false);

    fs.writeFileSync(marker, "1\n", "utf8");
    const staleDir = path.join(resDir, "app.infinite-gen-n-prev-123");
    fs.mkdirSync(staleDir, { recursive: true });
    fs.writeFileSync(path.join(staleDir, "dummy.txt"), "x", "utf8");

    assert.equal(upgradeMarkerExists(exe), true);
    clearUpgradeMarker(exe);
    clearStaleExtractedApps(exe);

    assert.equal(upgradeMarkerExists(exe), false);
    assert.equal(fs.existsSync(staleDir), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
