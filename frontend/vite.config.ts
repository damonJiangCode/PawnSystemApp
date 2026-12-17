import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(frontendRoot, "..");

export default defineConfig({
  root: frontendRoot,
  // The private .env lives at the repository root.
  envDir: projectRoot,
  plugins: [react()],
  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,
    // The shared types and the hoisted node_modules live at the repository root.
    fs: {
      allow: [projectRoot],
    },
  },
  // Default outDir: frontend/dist, owned by this package.
  build: {
    emptyOutDir: true,
  },

  test: {
    restoreMocks: true,
    projects: [
      // Vitest: test files run in Node
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,js}"],
          environment: "node",
        },
      },

      // Component tests run in jsdom, a fake browser
      {
        extends: true,
        test: {
          name: "components",
          setupFiles: ["src/test/setupComponentTests.ts"],
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
        },
      },
    ],
  },
});
