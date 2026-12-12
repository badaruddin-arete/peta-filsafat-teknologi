import { copyFile } from "node:fs/promises";
import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// GitHub Pages menyajikan 404.html untuk alamat yang tidak berbentuk berkas.
// Salinan index.html membuat tautan langsung tetap memuat aplikasi.
function salinHalaman404(): Plugin {
  return {
    name: "salin-halaman-404",
    apply: "build",
    // Berjalan setelah prerender TanStack Start yang juga berada pada tahap "post".
    enforce: "post",
    buildApp: {
      order: "post",
      async handler() {
        const keluaran = path.resolve(import.meta.dirname, "dist/client");
        await copyFile(path.join(keluaran, "index.html"), path.join(keluaran, "404.html"));
      },
    },
  };
}

export default defineConfig({
  base: process.env["VITE_BASE_PATH"] || "/",
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      spa: { enabled: true, prerender: { outputPath: "/index.html" } },
    }),
    viteReact(),
    salinHalaman404(),
  ],
});
