import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"]
  },
  resolve: {
    alias: {
      "@one4all/shared-types": path.resolve(__dirname, "packages/shared-types/src/index.ts"),
      "@one4all/flow-schema": path.resolve(__dirname, "packages/flow-schema/src/index.ts"),
      "@one4all/command-registry": path.resolve(__dirname, "packages/command-registry/src/index.ts"),
      "@one4all/runtime-engine": path.resolve(__dirname, "packages/runtime-engine/src/index.ts"),
      "@one4all/browser-adapter": path.resolve(__dirname, "packages/browser-adapter/src/index.ts"),
      "@one4all/automation-core": path.resolve(__dirname, "packages/automation-core/src/index.ts"),
      "@one4all/ui": path.resolve(__dirname, "packages/ui/src/index.ts")
    }
  }
});
