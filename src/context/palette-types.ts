export type PaletteId = "electric-sky" | "cyber-emerald" | "electric-violet" | "cosmic-amber" | "neon-rose";

export interface Palette {
  id: PaletteId;
  name: string;
  color: string;
  light: {
    primary: string;
    accent: string;
    ring: string;
  };
  dark: {
    primary: string;
    accent: string;
    ring: string;
  };
}

export const PALETTES: Palette[] = [
  {
    id: "electric-sky",
    name: "Electric Sky",
    color: "#38bdf8",
    light: {
      primary: "221 83% 53%",
      accent: "199 95% 45%",
      ring: "221 83% 53%",
    },
    dark: {
      primary: "199 95% 62%",
      accent: "221 83% 60%",
      ring: "199 95% 62%",
    },
  },
  {
    id: "cyber-emerald",
    name: "Cyber Emerald",
    color: "#10b981",
    light: {
      primary: "158 84% 40%",
      accent: "168 80% 36%",
      ring: "158 84% 40%",
    },
    dark: {
      primary: "158 84% 52%",
      accent: "160 84% 45%",
      ring: "158 84% 52%",
    },
  },
  {
    id: "electric-violet",
    name: "Electric Violet",
    color: "#a855f7",
    light: {
      primary: "262 83% 58%",
      accent: "250 84% 54%",
      ring: "262 83% 58%",
    },
    dark: {
      primary: "262 83% 68%",
      accent: "280 84% 65%",
      ring: "262 83% 68%",
    },
  },
  {
    id: "cosmic-amber",
    name: "Cosmic Amber",
    color: "#f59e0b",
    light: {
      primary: "35 92% 48%",
      accent: "24 95% 48%",
      ring: "35 92% 48%",
    },
    dark: {
      primary: "38 92% 58%",
      accent: "24 95% 58%",
      ring: "38 92% 58%",
    },
  },
  {
    id: "neon-rose",
    name: "Neon Rose",
    color: "#f43f5e",
    light: {
      primary: "336 84% 55%",
      accent: "320 85% 48%",
      ring: "336 84% 55%",
    },
    dark: {
      primary: "336 84% 65%",
      accent: "320 85% 60%",
      ring: "336 84% 65%",
    },
  },
];
