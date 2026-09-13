import { createContext } from "react";
import { AIContextType } from "./ai-types";

export * from "./ai-types";

export const AIContext = createContext<AIContextType | undefined>(undefined);
