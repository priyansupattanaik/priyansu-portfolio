import { useState, useEffect, useRef, type ReactNode } from "react";
import { Message, MessageAction } from "./ai-types";
import { AIContext } from "./ai-context";
import LeaAgent from "../utils/lea-agent";
import { useScrollTo } from "../hooks/useScrollTo";
import { usePalette } from "../hooks/usePalette";
import { useTheme } from "../components/theme-provider";
import { PaletteId } from "./palette-types";

const CHAT_STORAGE_KEY = "lea_chat_history";
const MAX_CLIENT_INPUT_LENGTH = 2000;
const MAX_STORED_MESSAGES = 100;

const generateId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const loadStoredMessages = (): Message[] => {
  try {
    const saved =
      localStorage.getItem(CHAT_STORAGE_KEY) ??
      localStorage.getItem("ai_chat_history");
    if (!saved) return [];

    if (!localStorage.getItem(CHAT_STORAGE_KEY) && localStorage.getItem("ai_chat_history")) {
      localStorage.removeItem("ai_chat_history");
    }

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (m): m is Message =>
          !!m &&
          typeof m === "object" &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .map((m) => ({
        id: typeof m.id === "string" && m.id.trim() ? m.id : generateId(),
        role: m.role,
        content: m.content,
        timestamp: typeof m.timestamp === "number" ? m.timestamp : Date.now(),
        actions: Array.isArray(m.actions) ? m.actions : undefined,
      }));
  } catch {
    return [];
  }
};

export const AIProvider = ({ children }: { children: ReactNode }) => {
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadStoredMessages);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef<Message[]>(messages);
  const scrollTo = useScrollTo();
  const { setPaletteId } = usePalette();
  const { setTheme } = useTheme();

  const toggleAI = () => setIsAIOpen((prev) => !prev);
  const openAI = () => setIsAIOpen(true);
  const closeAI = () => setIsAIOpen(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    try {
      const capped = messages.slice(-MAX_STORED_MESSAGES);
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(capped));
    } catch (e) {
      console.error("Failed to save chat history:", e);
    }
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    messagesRef.current = [];
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const executeAction = (action: MessageAction) => {
    try {
      switch (action.type) {
        case "navigate":
          if (action.payload) {
            scrollTo(action.payload);
            // On mobile view, optionally close chat so user sees the section
            if (window.innerWidth < 640) {
              setIsAIOpen(false);
            }
          }
          break;
        case "link":
          if (action.payload) {
            window.open(action.payload, "_blank", "noopener,noreferrer");
          }
          break;
        case "resume":
          window.open(action.payload || "/resume/Priyansu.pdf", "_blank", "noopener,noreferrer");
          break;
        case "palette":
          if (action.payload) {
            setPaletteId(action.payload as PaletteId);
          }
          break;
        case "theme":
          if (action.payload === "dark" || action.payload === "light") {
            setTheme(action.payload);
          }
          break;
        case "email":
          if (action.payload) {
            window.location.href = `mailto:${action.payload}`;
          }
          break;
      }
    } catch (e) {
      console.error("Action execution error:", e);
    }
  };

  const sendMessage = async (content: string) => {
    const trimmed = content.trim().slice(0, MAX_CLIENT_INPUT_LENGTH);
    if (!trimmed || isLoading) return;

    const newUserMsg: Message = {
      id: generateId(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    const updatedHistory = [...messagesRef.current, newUserMsg].slice(-MAX_STORED_MESSAGES);
    setMessages(updatedHistory);
    messagesRef.current = updatedHistory;
    setIsLoading(true);

    try {
      let botContent = "";
      let botActions: MessageAction[] | undefined;
      let botToolCalls: import("./ai-types").ToolExecutionRecord[] | undefined;

      // 1. Try cloud serverless endpoint first
      try {
        const requestHistory = updatedHistory.slice(-23);
        const response = await fetch("/.netlify/functions/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: requestHistory.map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (response.ok) {
          const responseData = await response.json();
          const text = responseData?.choices?.[0]?.message?.content;
          if (typeof text === "string" && text.trim().length > 0) {
            botContent = text;
            botToolCalls = Array.isArray(responseData.tool_calls) ? responseData.tool_calls : undefined;
            botActions = Array.isArray(responseData.actions) && responseData.actions.length > 0 ? responseData.actions : undefined;

            // Enrich with edge agent actions if server didn't provide specific chips
            if (!botActions || botActions.length === 0) {
              const agentRes = LeaAgent.processQuery(trimmed, updatedHistory);
              botActions = agentRes.actions;
              if (!botToolCalls || botToolCalls.length === 0) {
                botToolCalls = agentRes.toolCalls;
              }
            }
          }
        }
      } catch {
        // Fall through to autonomous edge agent engine
      }

      // 2. If cloud is not configured or fails, execute Lea Autonomous Agent engine
      if (!botContent) {
        // Simulate natural agent thinking latency
        await new Promise((r) => setTimeout(r, 350));
        const agentRes = LeaAgent.processQuery(trimmed, updatedHistory);
        botContent = agentRes.content;
        botActions = agentRes.actions;
        botToolCalls = agentRes.toolCalls;
      }

      const assistantMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: botContent,
        timestamp: Date.now(),
        actions: botActions,
        toolCalls: botToolCalls,
      };

      setMessages((prev) => {
        const next = [...prev, assistantMsg].slice(-MAX_STORED_MESSAGES);
        messagesRef.current = next;
        return next;
      });

      // Auto-trigger direct navigational or palette agent actions
      if (botActions && botActions.length > 0) {
        for (const act of botActions) {
          if (act.type === "navigate" && act.payload && /go to|jump to|scroll to|navigate to/i.test(trimmed)) {
            scrollTo(act.payload);
            break;
          } else if (act.type === "palette" && act.payload) {
            setPaletteId(act.payload as PaletteId);
            break;
          } else if (act.type === "theme" && (act.payload === "dark" || act.payload === "light")) {
            setTheme(act.payload);
            break;
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AIContext.Provider
      value={{
        isAIOpen,
        toggleAI,
        openAI,
        closeAI,
        messages,
        sendMessage,
        isLoading,
        clearChat,
        executeAction,
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export default AIProvider;
