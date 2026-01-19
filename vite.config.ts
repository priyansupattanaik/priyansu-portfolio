import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import viteCompression from "vite-plugin-compression";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    // Gzip compression
    viteCompression({
      algorithm: "gzip",
      ext: ".gz",
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    minify: "esbuild",
    // Increase warning limit slightly for the large Three.js chunk
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes("node_modules")) {
            // 1. ISOLATE THREE.JS (The heaviest part of your app)
            if (
              id.includes("three") ||
              id.includes("@react-three") ||
              id.includes("maath")
            ) {
              return "vendor-3d";
            }

            // 2. ISOLATE ANIMATIONS (Framer Motion is large and independent)
            if (id.includes("framer-motion")) {
              return "vendor-animation";
            }

            // 3. ISOLATE SUPABASE (Independent logic)
            if (id.includes("@supabase") || id.includes("supabase-js")) {
              return "vendor-supabase";
            }

            // NOTE: We do NOT force React into a specific chunk here.
            // Leaving React and small utils (lucide, clsx) to Vite's default
            // strategy automatically solves the circular dependency.
          }
        },
      },
    },
  },
});
