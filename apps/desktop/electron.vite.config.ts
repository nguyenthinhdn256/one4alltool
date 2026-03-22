import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";

const aliases = {
  "@one4all/shared-types": path.resolve(__dirname, "../../packages/shared-types/src/index.ts"),
  "@one4all/flow-schema": path.resolve(__dirname, "../../packages/flow-schema/src/index.ts"),
  "@one4all/command-registry": path.resolve(__dirname, "../../packages/command-registry/src/index.ts"),
  "@one4all/runtime-engine": path.resolve(__dirname, "../../packages/runtime-engine/src/index.ts"),
  "@one4all/browser-adapter": path.resolve(__dirname, "../../packages/browser-adapter/src/index.ts"),
  "@one4all/automation-core": path.resolve(__dirname, "../../packages/automation-core/src/index.ts"),
  "@one4all/ui": path.resolve(__dirname, "../../packages/ui/src/index.ts")
};

const mainExternal = ["electron", "playwright", "playwright-core", "chromium-bidi"];

export default defineConfig({
  main: {
    resolve: {
      alias: aliases
    },
    build: {
      rollupOptions: {
        external: mainExternal
      }
    }
  },
  preload: {
    resolve: {
      alias: aliases
    },
    build: {
      rollupOptions: {
        external: ["electron"]
      }
    }
  },
  renderer: {
    plugins: [react()],
    resolve: {
      alias: aliases
    }
  }
});
