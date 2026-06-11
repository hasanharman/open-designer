import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts"],
    environment: "node",
  },
  resolve: {
    alias: {
      "@open-designer/catalog": "/Users/harman/Documents/Designer/packages/catalog/src/index.ts",
    },
  },
})
