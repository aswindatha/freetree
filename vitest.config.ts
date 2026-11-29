import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Minimal Vitest config for pure server-side logic (validation, utils, theme,
// rate limiting). Components and DB-backed flows are covered by manual and
// edge verification rather than the unit suite.
export default defineConfig({
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
});
