import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: {
    // The backend defaults to http://localhost:3000 for both the OAuth
    // redirect (app.frontend-url) and CORS (app.cors.allowed-origins),
    // so the dev server must run here or sign-in breaks.
    port: 3000,
    strictPort: true,
  },
});
