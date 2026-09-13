import { createContext } from "react";
import { Palette, PaletteId } from "./palette-types";

export interface PaletteContextType {
  palette: Palette;
  setPaletteId: (id: PaletteId) => void;
  allPalettes: Palette[];
}

export const PaletteContext = createContext<PaletteContextType | undefined>(undefined);
