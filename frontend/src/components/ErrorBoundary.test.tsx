import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

// a child that always fails while rendering.
function Broken(): never {
  throw new Error("test error");
}

test("shows its children when nothing throws", () => {
  render(
    <ErrorBoundary>
      <p>Hello</p>
    </ErrorBoundary>,
  );

  expect(screen.getByText("Hello")).toBeInTheDocument();
});

test("shows the fallback when a child throws", () => {
  // The error is expected here, so keep the test output quiet.
  vi.spyOn(console, "error").mockImplementation(() => {});

  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  );

  expect(screen.getByText("Something went wrong.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
});
