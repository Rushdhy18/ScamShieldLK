import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: Number(process.env.DEV_CLIENT_PORT || 5173),
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:" + (process.env.PORT || 5000),
        // Keep the browser-facing host so the auth route's same-origin check
        // sees the actual development origin instead of the proxy target.
        configure(proxy) {
          proxy.on("proxyReq", (proxyReq, req) => {
            if (req.headers.host) proxyReq.setHeader("host", req.headers.host);
          });
        },
      },
    },
  },
});
