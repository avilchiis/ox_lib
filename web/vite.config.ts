import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import optimizeLocales from "@react-aria/optimize-locales-plugin";

export default defineConfig({
  base: "./",
  server: { port: 3150 },
  build: { assetsInlineLimit: 65536, chunkSizeWarningLimit: 900, outDir: "dist/web" },
  plugins: [react(), tailwindcss(), { ...optimizeLocales.vite({ locales: ["en-US"] }), enforce: "pre" }],
});
