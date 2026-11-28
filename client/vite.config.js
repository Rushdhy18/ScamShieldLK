import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: Number(process.env.DEV_CLIENT_PORT || 5173),
    strictPort: true,
    proxy: { "/api": "http://localhost:" + (process.env.PORT || 5000) },
  },
});
