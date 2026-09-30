import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@designcodeio/threeui/style.css": path.resolve(__dirname, "./src/shaders/threeui.css"),
      "@designcodeio/threeui": path.resolve(__dirname, "./src/shaders/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: false,
    passWithNoTests: true,
    exclude: ["**/node_modules/**", "**/.agents/**", "**/dist/**"],
  },
});

