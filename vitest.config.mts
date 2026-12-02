import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "."),
    },
  },
  test: {
    globals: true,
    pool: "threads",
    maxWorkers: 2,
    setupFiles: ["tests/setup.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: [
            "tests/engine/**/*.test.ts",
            "tests/audit/**/*.test.ts",
            "tests/save/**/*.test.ts",
            "tests/summary/**/*.test.ts",
            "tests/seo/**/*.test.ts",
            "tests/content/**/*.test.ts",
            "tests/audio/**/*.test.ts",
            "tests/avatar/**/*.test.ts",
            "tests/animations/**/*.test.ts",
            "tests/scaffold.test.ts",
            "lib/**/*.test.ts",
          ],
        },
      },
      {
        extends: true,
        test: {
          name: "jsdom",
          environment: "jsdom",
          include: [
            "tests/ui/**/*.test.{ts,tsx}",
            "tests/store/**/*.test.{ts,tsx}",
            "tests/motion/**/*.test.{ts,tsx}",
            "components/**/*.test.{ts,tsx}",
          ],
        },
      },
    ],
  },
});