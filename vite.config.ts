import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [react()],
	// Relative asset paths: the build works at a domain root and in a sub-folder
	// (GitHub Pages serves this project under /soa-cv/).
	base: "./",
	// No PostCSS plugins: an inline config also stops Vite from picking up a
	// postcss.config.* file from a parent folder on the build machine.
	css: { postcss: { plugins: [] } },
});
