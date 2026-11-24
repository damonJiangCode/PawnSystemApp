import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, getImageSrc, requestJson } from "./http";

test("getImageSrc adds the server address and keeps the photo version", () => {
  assert.equal(
    getImageSrc("/items/40/image?v=abc12345"),
    "http://localhost:3000/items/40/image?v=abc12345",
  );
});

test("getImageSrc returns null when there is no photo", () => {
  assert.equal(getImageSrc(null), null);
  assert.equal(getImageSrc(undefined), null);
  assert.equal(getImageSrc(""), null);
});

test("an error status throws an ApiError with the server's message, status and field", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      { field: "employee_password", message: ["PIN is wrong", "Try again"] },
      { status: 400 },
    ),
  );
  const error = await requestJson(new URL("http://test/x")).catch((e) => e);
  assert.ok(error instanceof ApiError);
  assert.equal(error.message, "PIN is wrong; Try again");
  assert.equal(error.status, 400);
  assert.equal(error.field, "employee_password");
});

test("an unreachable server throws a plain Error, not an ApiError", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("fetch failed");
  });
  const error = await requestJson(new URL("http://test/x")).catch((e) => e);
  assert.ok(error instanceof Error);
  assert.ok(!(error instanceof ApiError));
  assert.match(error.message, /Unable to reach the server/);
});
