export interface MessageAction {
  label: string;
  type: "navigate" | "link" | "resume" | "palette" | "theme" | "email";
  payload?: string;
}

export interface ToolExecutionRecord {
  tool: string;
  input?: Record<string, unknown> | string;
  outputSummary?: string;
  status?: "success" | "running" | "error";
}

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  actions?: MessageAction[];
  toolCalls?: ToolExecutionRecord[];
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
  executeAction: (action: MessageAction) => void;
}
