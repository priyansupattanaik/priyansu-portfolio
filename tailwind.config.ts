import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: [
          '"Satoshi"',
          '"Inter Tight"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        display: [
          '"Fraunces"',
          '"Instrument Serif"',
          'Georgia',
          'serif',
        ],
        body: [
          '"Satoshi"',
          '"Inter Tight"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"IBM Plex Mono"',
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'monospace',
        ],
      },
      colors: {
        // Sarvam-inspired Light Surfaces
        sf: {
          DEFAULT: "#FCFCFC",
          secondary: "#F5F5F5",
          tertiary: "#EFEFEF",
          card: "#FFFFFF",
        },
        // Sarvam-inspired Typography
        tx: {
          DEFAULT: "#1F1F1F",
          secondary: "#4A4A4A",
          tertiary: "#767676",
          muted: "#9E9E9E",
        },
        // Warm Terracotta / Saffron Palette
        saffron: {
          50: "#FEF7F3",
          100: "#FEEDE6",
          200: "#FCD6C5",
          300: "#F8B598",
          400: "#F38858",
          500: "#E96C2F",
          600: "#D3551C",
          700: "#AF4014",
          800: "#8D3414",
          900: "#732C14",
        },
        // Cool Indigo / Periwinkle Palette
        indigoAccent: {
          50: "#F4F7FF",
          100: "#E8EFFC",
          200: "#D5E2FA",
          300: "#A7C0F1",
          400: "#84A4EA",
          500: "#6A88E2",
          600: "#506BC7",
          700: "#3F53A6",
        },
        // Subtle India-land Moss Green
        moss: {
          50: "#F5F9F0",
          100: "#F2F8EB",
          500: "#83C040",
          700: "#5E932A",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        progress: {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
        'glow-breathe': {
          '0%, 100%': { transform: 'scale(1) translate(0px, 0px)', opacity: '0.75' },
          '50%': { transform: 'scale(1.08) translate(15px, -10px)', opacity: '0.95' },
        },
        'gentle-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        progress: "progress 1.5s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        'glow-breathe': 'glow-breathe 9s ease-in-out infinite alternate',
        'gentle-spin': 'gentle-spin 60s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
