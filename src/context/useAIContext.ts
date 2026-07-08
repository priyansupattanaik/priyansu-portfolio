import { useContext } from "react";
import { AIContext } from "./ai-context";

export const useAIContext = () => {
  const context = useContext(AIContext);
  if (context === undefined) {
    throw new Error("useAIContext must be used within an AIProvider");
  }
  return context;
};
