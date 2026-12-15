import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resourcePages } from "./scripts/resource-pages.mjs";
export default defineConfig({
  plugins: [react(), resourcePages()],
  base: "/",
  build: { outDir: "../dist", emptyOutDir: true },
  resolve: { preserveSymlinks: true },
  test: { include: ["tests/**/*.test.{ts,tsx}"] },
});
