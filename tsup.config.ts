import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "index.ts",
    cli: "src/cli.ts",
    mcp: "src/mcp.ts",
  },
  format: ["esm"],
  target: "esnext",
  outDir: "dist",
  splitting: false,
  sourcemap: false,
  dts: true,
  clean: true,
  banner: { js: "#!/usr/bin/env node" },
  platform: "node",
});
