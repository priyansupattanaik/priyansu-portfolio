import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MessageSquare, X, ChevronRight, BrainCircuit } from "lucide-react";
import { useAIContext } from "../../context/useAIContext";
import BloubCloudMascot, { MascotState } from "./BloubCloudMascot";

const SUGGESTED_QUESTIONS = [
  "What are Priyansu's best AI projects?",
  "Tell me about Career Copilot & VisionGuard",
  "What is Priyansu's technical stack?",
  "Does Priyansu have production LLM experience?",
];

export const FloatingMascotCompanion: React.FC = () => {
  const { isAIOpen, openAI, sendMessage, isLoading } = useAIContext();
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });
  const [bubbleOpen, setBubbleOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768;
    }
    return false;
  });
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Rotate sample suggestion every 7 seconds when idle
  useEffect(() => {
    if (!bubbleOpen || isAIOpen || isLoading) return;
    const interval = setInterval(() => {
      setCurrentPromptIndex((prev) => (prev + 1) % SUGGESTED_QUESTIONS.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [bubbleOpen, isAIOpen, isLoading]);

  // Determine current mascot state
  let mascotState: MascotState = "idle";
  if (isLoading) {
    mascotState = "thinking";
  } else if (isHovered) {
    mascotState = "happy";
  }

  const handleMascotClick = () => {
    openAI();
  };

  const handlePromptClick = (prompt: string) => {
    openAI();
    setTimeout(() => {
      sendMessage(prompt);
    }, 250);
  };

  // Hide the floating companion when the full AI drawer is open,
  // since the chat header has the mascot embedded inside!
  if (isAIOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end pointer-events-none safe-bottom safe-x">
      <div className="relative pointer-events-auto flex flex-col items-end">
        {/* Interactive Speech / Prompt Bubble */}
        <AnimatePresence>
          {bubbleOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="mb-2.5 w-[calc(100vw-2.5rem)] max-w-[320px] rounded-2xl border border-border/80 bg-card p-3.5 shadow-2xl backdrop-blur-md text-card-foreground [transform-style:preserve-3d]"
            >
              {/* Bubble Header */}
              <div className="flex items-center justify-between pb-2 border-b border-border/60">
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-[11px] font-brand font-bold tracking-tight text-foreground">
                    Lea • AI Copilot
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-md bg-primary/10 text-primary border border-primary/20">
                    Reactive Cloud
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBubbleOpen(false);
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-md hover:bg-muted"
                  aria-label="Dismiss message bubble"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Status / Prompt Message */}
              <div className="py-2">
                {isLoading ? (
                  <div className="flex items-center gap-2 text-xs text-primary font-mono animate-pulse">
                    <BrainCircuit size={14} />
                    <span>Executing tools & reasoning...</span>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Hi! I’m <span className="font-semibold text-foreground">Lea</span>. Ask me anything about Priyansu’s projects, skills, or resume:
                    </p>
                    <button
                      type="button"
                      onClick={() => handlePromptClick(SUGGESTED_QUESTIONS[currentPromptIndex]!)}
                      className="mt-2 w-full text-left p-2 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/15 hover:border-primary/30 transition-all duration-200 group/item flex items-center justify-between gap-1.5"
                    >
                      <span className="text-[11px] font-medium text-foreground line-clamp-1">
                        "{SUGGESTED_QUESTIONS[currentPromptIndex]}"
                      </span>
                      <ChevronRight size={13} className="text-primary shrink-0 transition-transform group-hover/item:translate-x-0.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 pt-1.5 border-t border-border/50">
                <button
                  type="button"
                  onClick={openAI}
                  className="flex-1 glass-btn-primary min-h-8 py-1 px-2.5 text-[11px] font-medium justify-center"
                >
                  <MessageSquare size={12} className="mr-1" />
                  Chat with Lea
                </button>
              </div>

              {/* Pointer arrow tip */}
              <div className="absolute -bottom-2 right-8 w-4 h-4 bg-card/95 border-r border-b border-border/80 transform rotate-45" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Mascot Button */}
        <div
          className="relative group cursor-pointer flex items-center justify-center focus:outline-none"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleMascotClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleMascotClick();
            }
          }}
          aria-label="Open AI Assistant Lea"
        >
          {/* Cloud Mascot */}
          <div className="relative rounded-full p-1 bg-card border border-border/80 shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-105 active:scale-95">
            <BloubCloudMascot
              size={isMobile ? 54 : 68}
              state={mascotState}
              lookAtPointer={true}
              interactive={true}
              glow={false}
            />

            {/* Micro status ping */}
            <span className="absolute bottom-1 right-1 flex h-2.5 w-2.5 sm:h-3 sm:w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-500 border-2 border-card" />
            </span>

            {/* Small speech restore pill if closed */}
            {!bubbleOpen && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleOpen(true);
                }}
                className="absolute -top-1 -left-1 p-1 rounded-full bg-primary text-primary-foreground shadow-md hover:scale-110 transition-transform"
                title="Show suggestions"
              >
                <Sparkles size={11} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingMascotCompanion;
