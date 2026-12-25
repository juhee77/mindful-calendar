import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/domain/**/*.ts",
        "src/services/storage/**/*.ts",
        "src/services/notifications/timeParser.ts",
      ],
      exclude: [
        "src/**/*.test.ts",
        "src/domain/types.ts",
        "src/domain/seedData.ts",
        "src/services/storage/types.ts",
        "src/services/storage/index.ts",
        "src/services/storage/index.native.ts",
      ],
      reporter: ["text", "json-summary"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
});
