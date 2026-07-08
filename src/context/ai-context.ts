import { createContext } from "react";

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
};

export interface AIContextType {
  isAIOpen: boolean;
  toggleAI: () => void;
  openAI: () => void;
  closeAI: () => void;
  messages: Message[];
  sendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
  clearChat: () => void;
}

export const AIContext = createContext<AIContextType | undefined>(undefined);
