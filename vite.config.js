import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo (npm run dev) Vite sirve el frontend y reenvía la API y los videos al backend.
const backend = "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": backend, "/media": backend } },
  build: { outDir: "dist", sourcemap: false },
});
