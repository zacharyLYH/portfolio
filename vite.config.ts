import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { writingsPlugin } from "./scripts/vite-plugin-writings.ts";
import { siteFilesPlugin } from "./scripts/vite-plugin-site-files.ts";

export default defineConfig({
  plugins: [
    react({ compiler: true }),
    tailwindcss(),
    writingsPlugin(),
    siteFilesPlugin(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  preview: {
    allowedHosts: ["portfolio.bytesbylyh.dev"],
  },
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
  },
});
