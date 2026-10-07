import type { Config } from "tailwindcss";

export default {
  darkMode: "media",
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Inter Tight"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        display: [
          '"Fraunces"',
          'Georgia',
          'serif',
        ],
        mono: [
          '"IBM Plex Mono"',
          'ui-monospace',
          'monospace',
        ],
      },
      colors: {
        page: "#FBFBFA",
        tx: {
          DEFAULT: "#1C1C1C",
          muted: "#6B6B6B",
        },
        border: "#E7E7E5",
        accent: "#D96A32",
      },
    },
  },
  plugins: [],
} satisfies Config;
