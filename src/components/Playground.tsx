import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, X, RefreshCw, Zap } from "lucide-react";

const Playground = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hue, setHue] = useState(211); // Default Blue
  const [radius, setRadius] = useState(0.5); // Default Radius

  // Real-time CSS Injection
  useEffect(() => {
    const root = document.documentElement;
    // Update generic accent color using HSL
    root.style.setProperty("--accent", `${hue} 100% 50%`);
    // Update Tailwind-like primary color approximation for glow effects
    root.style.setProperty("--primary", `${hue} 100% 50%`);
    // Update border radius
    root.style.setProperty("--radius", `${radius}rem`);
  }, [hue, radius]);

  const resetDefaults = () => {
    setHue(211);
    setRadius(0.5);
  };

  return (
    <>
      {/* Trigger Button (Fixed on Left Side) */}
      <motion.button
        initial={{ x: -50 }}
        animate={{ x: 0 }}
        className="fixed left-0 top-1/3 z-40 bg-black/50 backdrop-blur-md border-y border-r border-white/10 p-3 rounded-r-lg text-white/50 hover:text-blue-400 hover:border-blue-500/50 transition-all hover:pl-5 group"
        onClick={() => setIsOpen(true)}
      >
        <Settings className="w-5 h-5 animate-spin-slow group-hover:animate-spin" />
      </motion.button>

      {/* Control Panel Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          >
            <div className="w-full max-w-md bg-black border border-white/10 rounded-lg shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                <div className="flex items-center gap-2 text-blue-400">
                  <Zap size={16} />
                  <span className="font-mono text-sm font-bold tracking-wider">
                    SYSTEM_OVERRIDE
                  </span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/50 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Controls */}
              <div className="p-6 space-y-8">
                {/* Hue Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-mono text-muted-foreground uppercase">
                    <span>Accent_Hue</span>
                    <span>{hue}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={hue}
                    onChange={(e) => setHue(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="w-full h-2 rounded-full bg-gradient-to-r from-red-500 via-green-500 to-blue-500 opacity-20" />
                </div>

                {/* Radius Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-mono text-muted-foreground uppercase">
                    <span>Interface_Roundness</span>
                    <span>{radius}rem</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={resetDefaults}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-mono bg-white/5 hover:bg-white/10 border border-white/10 rounded-sm text-white/70 transition-colors"
                  >
                    <RefreshCw size={12} /> RESET_CONFIG
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-2 text-xs font-mono bg-blue-500 hover:bg-blue-600 text-white rounded-sm transition-colors font-bold tracking-wider"
                  >
                    APPLY_PATCH
                  </button>
                </div>

                <div className="text-[10px] text-center text-white/20 font-mono">
                  WARNING: Changes are strictly local to your session.
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Playground;
