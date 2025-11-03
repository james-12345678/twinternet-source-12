import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8089,
    proxy: {
      "/anansiai": {
        target: "http://13.61.176.255",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom", "canvg", "rgbcolor", "raf", "scheduler"], // <-- add canvg and rgbcolor
    force: true,
  },
  define: {
    "process.env": {},
  },
  build: {
    commonjsOptions: {
      include: [/react/, /react-dom/, /canvg/, /rgbcolor/, /raf/, /scheduler/], // <-- include canvg and rgbcolor
    },
  },
}));
