import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(
    Boolean,
  ),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Optimization Settings
    minify: "esbuild", // Faster and efficient minification
    cssMinify: true,
    sourcemap: false, // Disable sourcemaps in production for security and smaller uploads
    chunkSizeWarningLimit: 1000, // Increase warning limit for the 3D engine chunks
    rollupOptions: {
      output: {
        // INTELLIGENT CHUNKING: Separation of concerns
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-ui": [
            "@radix-ui/react-slot",
            "@radix-ui/react-dialog",
            "class-variance-authority",
            "clsx",
            "tailwind-merge",
          ],
          "vendor-animation": ["framer-motion"],
          "vendor-3d": ["three", "@react-three/fiber", "@react-three/drei"],
          "vendor-supabase": ["@supabase/supabase-js", "@tanstack/react-query"],
        },
      },
    },
  },
}));
