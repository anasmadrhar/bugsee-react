import { defineConfig } from "tsup";

export default defineConfig([
  // Client bundle (React components)
  {
    entry: ["src/index.ts"],
    format: ["cjs", "esm"],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    external: ["react", "react-dom", "html-to-image"],
    esbuildOptions(options) {
      options.banner = {
        js: '"use client";',
      };
    },
  },
  // Server bundle (Next.js handler + Express middleware)
  {
    entry: ["src/server.ts"],
    format: ["cjs", "esm"],
    dts: true,
    splitting: false,
    sourcemap: true,
    external: ["express", "jszip", "crypto"],
  },
]);
