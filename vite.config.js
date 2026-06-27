import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "https://connectly-backend-0trcym85wmas.zablerkhanahmad.deno.net",
        changeOrigin: true
      },
      "/socket.io": {
        target: "https://connectly-backend-0trcym85wmas.zablerkhanahmad.deno.net",
        changeOrigin: true,
        ws: true
      }
    }
  }
});
