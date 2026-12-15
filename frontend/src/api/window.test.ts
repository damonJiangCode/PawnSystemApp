import assert from "node:assert/strict";
import { onTestFinished, test } from "vitest";
import { getWindowApi } from "./window";

test("getWindowApi returns the preload bridge, or undefined in a plain browser", () => {
  const host = globalThis as { window?: unknown };
  onTestFinished(() => {
    delete host.window;
  });
  const bridge = { focusMainWindow: () => Promise.resolve() };
  host.window = { appAPI: { window: bridge } };
  assert.equal(getWindowApi(), bridge);
  host.window = {};
  assert.equal(getWindowApi(), undefined);
});
