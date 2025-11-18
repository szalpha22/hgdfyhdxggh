import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // allow external access for Replit
    port: 5000,
    strictPort: false,
    allowedHosts: ["*"], // allow Replit proxy hostname
    hmr: {
      clientPort: 443, // Replit proxies through HTTPS
      overlay: false,
    },
  },
  preview: {
    host: true,
    port: 5000,
  },
});
