import React, { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { usePalette } from "../hooks/usePalette";
import { PaletteId } from "../context/palette-types";
import { motion, AnimatePresence } from "framer-motion";

export const PaletteSwitcher: React.FC = () => {
  const { palette, setPaletteId, allPalettes } = usePalette();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 active:scale-95 shadow-sm"
        aria-label="Change color palette"
        title={`Current palette: ${palette.name}`}
      >
        <span
          className="h-3 w-3 rounded-full transition-transform duration-300 group-hover:scale-125 shadow-[0_0_8px_currentColor]"
          style={{ backgroundColor: palette.color, color: palette.color }}
        />
        <Palette
          size={12}
          className="absolute -bottom-0.5 -right-0.5 text-muted-foreground opacity-70 group-hover:opacity-100"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card p-2 shadow-2xl z-50 depth-bevel"
          >
            <div className="px-2 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
              Color Palette
            </div>
            <div className="space-y-1">
              {allPalettes.map((item) => {
                const isSelected = item.id === palette.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPaletteId(item.id as PaletteId);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-all duration-150 ${
                      isSelected
                        ? "bg-primary/15 text-foreground font-semibold"
                        : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 rounded-full shadow-[0_0_6px_currentColor]"
                        style={{ backgroundColor: item.color, color: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    {isSelected && <Check size={14} className="text-primary" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaletteSwitcher;
