import { defineConfig, loadEnv, type ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";
import react from "@vitejs/plugin-react-swc";
import path from "path";

import viteCompression from "vite-plugin-compression";
import { VitePWA } from "vite-plugin-pwa";
import { handleChatRequest } from "./netlify/functions/chat/chat.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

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
      {
        name: "netlify-functions-mock",
        configureServer(server: ViteDevServer) {
          server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
            if (req.url && req.url.startsWith("/.netlify/functions/chat")) {
              if (req.method !== "POST" && req.method !== "OPTIONS") {
                res.statusCode = 405;
                res.end("Method Not Allowed");
                return;
              }

              let body = "";
              req.on("data", (chunk: Buffer) => {
                body += chunk;
              });

              req.on("end", async () => {
                try {
                  const response = await handleChatRequest(
                    new Request(`http://${req.headers.host || "localhost"}${req.url}`, {
                      method: req.method,
                      headers: req.headers as Record<string, string>,
                      body: req.method === "POST" ? body : undefined,
                    }),
                    {
                      getEnv: (name: string) => env[name] || "",
                    },
                  );

                  res.statusCode = response.status;
                  response.headers.forEach((value, key) => res.setHeader(key, value));
                  res.end(Buffer.from(await response.arrayBuffer()));
                } catch (err) {
                  const errorMessage = err instanceof Error ? err.message : String(err);
                  res.statusCode = 500;
                  res.setHeader("Content-Type", "application/json");
                  res.end(JSON.stringify({ error: errorMessage }));
                }
              });
              return;
            }
            next();
          });
        },
      },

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
        description: "Priyansu Pattanaik - AI Engineer Portfolio",
        theme_color: "#080C16",
        background_color: "#080C16",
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
        // Opening /resume/Priyansu.pdf is a navigation. Without this denylist
        // the service worker answers it with index.html, so the PDF never renders
        // on Vercel or Netlify after the worker installs.
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/\.netlify\//,
          /\/[^/?]+\.[^/]+$/,
        ],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@designcodeio/threeui/style.css": path.resolve(__dirname, "./src/shaders/threeui.css"),
      "@designcodeio/threeui": path.resolve(__dirname, "./src/shaders/index.ts"),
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
          if (id.includes("3d-paper") || id.includes("/shaders/")) {
            return "three-d-paper";
          }
          if (id.includes("node_modules")) {
            if (id.includes("react-router-dom") || id.includes("react-dom") || id.includes("/react/")) {
              return "vendor-react";
            }
            if (id.includes("framer-motion") || id.includes("/motion/")) {
              return "vendor-motion";
            }
            if (id.includes("lucide-react")) {
              return "vendor-icons";
            }
            if (id.includes("@radix-ui") || id.includes("sonner") || id.includes("clsx") || id.includes("tailwind-merge")) {
              return "vendor-ui";
            }
          }
        },
      },
    },
  },
  };
});
