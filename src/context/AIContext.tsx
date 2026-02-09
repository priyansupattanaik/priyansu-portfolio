import React, { createContext, useContext, useState, ReactNode } from "react";

interface AIContextType {
  isAIOpen: boolean;
  toggleAI: () => void;
  openAI: () => void;
  closeAI: () => void;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

export const AIProvider = ({ children }: { children: ReactNode }) => {
  const [isAIOpen, setIsAIOpen] = useState(false);

  const toggleAI = () => setIsAIOpen((prev) => !prev);
  const openAI = () => setIsAIOpen(true);
  const closeAI = () => setIsAIOpen(false);

  return (
    <AIContext.Provider value={{ isAIOpen, toggleAI, openAI, closeAI }}>
      {children}
    </AIContext.Provider>
  );
};

export const useAIContext = () => {
  const context = useContext(AIContext);
  if (context === undefined) {
    throw new Error("useAIContext must be used within an AIProvider");
  }
  return context;
};
