import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

import viteCompression from "vite-plugin-compression";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  return {
    server: {
      host: "127.0.0.1",
      port: 8080,
      watch: {
        ignored: ["**/demos/output/**", "**/demos/node_modules/**"],
      },
    },
    plugins: [
      react(),
      viteCompression({
        verbose: false,
        disable: false,
        threshold: 1024,
        algorithm: "gzip",
        ext: ".gz",
      }),
      viteCompression({
        verbose: false,
        disable: false,
        threshold: 1024,
        algorithm: "brotliCompress",
        ext: ".br",
      }),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "robots.txt"],
        manifest: {
          name: "Priyansu Pattanaik",
          short_name: "Priyansu",
          description: "Priyansu Pattanaik, AI Engineer. LLM, RAG and computer-vision systems built with Python, FastAPI and React.",
          theme_color: "#FCFCFC",
          background_color: "#FCFCFC",
          display: "standalone",
          orientation: "portrait",
          start_url: "/",
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/\.netlify\//,
            /\/[^/?]+\.[^/]+$/,
          ],
        },
      }),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    esbuild: {
      legalComments: "none",
      drop: mode === "production" ? ["console", "debugger"] : [],
    },
    build: {
      minify: "esbuild",
      cssMinify: true,
      sourcemap: false,
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (id.includes("react-router-dom") || id.includes("react-dom") || id.includes("/react/")) {
                return "vendor-react";
              }
              if (id.includes("framer-motion") || id.includes("/motion/")) {
                return "vendor-motion";
              }
              if (id.includes("@radix-ui") || id.includes("clsx") || id.includes("tailwind-merge")) {
                return "vendor-ui";
              }
            }
          },
        },
      },
    },
  };
});
