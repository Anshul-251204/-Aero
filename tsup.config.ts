import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/index.ts"],
	format: ["esm", "cjs"], // build both ESM & CJS
	dts: true, // generate .d.ts
	sourcemap: true,
	clean: true,
	outDir: "dist",
	minify: false,
	treeshake: true,
	target: "es2017",
});
