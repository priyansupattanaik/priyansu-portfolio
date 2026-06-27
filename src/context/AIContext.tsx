import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import data, { Project, SkillCategory } from "../data/data";
import aiKnowledge from "../data/ai-knowledge.md?raw";

const CHAT_STORAGE_KEY = "lea_chat_history";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
};

interface AIContextType {
  isAIOpen: boolean;
  toggleAI: () => void;
  openAI: () => void;
  closeAI: () => void;
  messages: Message[];
  sendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
  clearChat: () => void;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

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
        id: m.id ?? generateId(),
        role: m.role,
        content: m.content,
        timestamp: m.timestamp ?? Date.now(),
      }));
  } catch {
    return [];
  }
};

const generateMockResponse = (input: string): string => {
  const lowerInput = input.toLowerCase().trim();

  const knowledgeLines = aiKnowledge.split("\n");
  for (const line of knowledgeLines) {
    const cleanLine = line.trim();
    if (cleanLine.startsWith("-") && cleanLine.toLowerCase().includes(lowerInput)) {
      return `(Offline Knowledge) ${cleanLine.replace(/^-\s*/, "")}`;
    }
  }

  if (lowerInput.includes("project") || lowerInput.includes("work") || lowerInput.includes("build")) {
    const projectNames = data.projects.map((p: Project) => p.name).join(", ");
    return `(Offline Mode) I've worked on several exciting projects, including ${projectNames}. You can view more details in the Projects section!`;
  }

  if (lowerInput.includes("skill") || lowerInput.includes("stack") || lowerInput.includes("tech")) {
    const techStack = data.skills
      .flatMap((s: SkillCategory) => s.skills.map((skill) => skill.name))
      .slice(0, 5)
      .join(", ");
    return `(Offline Mode) My technical stack includes ${techStack}, and more. I'm always learning new technologies!`;
  }

  if (lowerInput.includes("contact") || lowerInput.includes("email") || lowerInput.includes("reach")) {
    return `(Offline Mode) You can reach me at ${data.personalInfo.email}. I'm always open to new opportunities!`;
  }

  if (lowerInput.includes("experience") || lowerInput.includes("job") || lowerInput.includes("history")) {
    return `(Offline Mode) I have experience working as a ${data.personalInfo.title}. Check out the Experience section for my work history.`;
  }

  if (lowerInput.includes("hello") || lowerInput.includes("hi") || lowerInput.includes("hey")) {
    return `(Offline Mode) Hello! I'm Lea, Priyansu's AI assistant. How can I help you today?`;
  }

  return (
    "(Offline Mode) I'm currently unable to access the cloud, but you can contact Priyansu at " +
    data.personalInfo.email +
    "!"
  );
};

const createSystemPrompt = (): string => {
  const skills = data.skills.flatMap((cat) => cat.skills.map((s) => s.name)).join(", ");
  const projects = data.projects.map((p) => `${p.name} (${p.technologies.join(", ")})`).join("; ");

  return `
    You are Lea, Priyansu's AI Assistant.
    Your goal is to answer questions about Priyansu Pattanaik based on his portfolio data.
    
    Here is the general context about Priyansu:
    - Name: ${data.personalInfo.name}
    - Title: ${data.personalInfo.title}
    - Summary: ${data.personalInfo.description}
    - Email: ${data.personalInfo.email}
    - LinkedIn: ${data.socialLinks.find((l) => l.id === "linkedin")?.url}
    
    - Skills: ${skills}
    
    - Projects: ${projects}
    
    - Experience: ${data.experience.map((e) => `${e.title} at ${e.company} (${e.duration})`).join("; ")}

    Additional Knowledge Base from ai-knowledge.md:
    ${aiKnowledge}

    Guidelines:
    - Be concise, professional, and friendly.
    - If you are asked something you do not know, say: "I don't have that information right now. You can reach out to Priyansu."
    - If you cannot answer a question, advise the user to contact Priyansu.
    - Do not make up facts.
    - Keep answers short (under 3 sentences) unless asked for details.
    - Remember prior messages in this conversation and refer back to them when relevant.
  `;
};

export const AIProvider = ({ children }: { children: ReactNode }) => {
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadStoredMessages);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef<Message[]>(messages);

  const toggleAI = () => setIsAIOpen((prev) => !prev);
  const openAI = () => setIsAIOpen(true);
  const closeAI = () => setIsAIOpen(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save chat history:", e);
    }
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    messagesRef.current = [];
    localStorage.removeItem(CHAT_STORAGE_KEY);
  };

  const sendMessage = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;

    const newUserMsg: Message = {
      id: generateId(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    const updatedHistory = [...messagesRef.current, newUserMsg];
    setMessages(updatedHistory);
    messagesRef.current = updatedHistory;
    setIsLoading(true);

    try {
      const systemPrompt = createSystemPrompt();

      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPrompt },
            ...updatedHistory.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const responseData = await response.json();
      const botContent = responseData.choices?.[0]?.message?.content || "I couldn't generate a response.";

      const assistantMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: botContent,
        timestamp: Date.now(),
      };

      setMessages((prev) => {
        const next = [...prev, assistantMsg];
        messagesRef.current = next;
        return next;
      });
    } catch (error) {
      console.warn("API failed, falling back to mock:", error);

      const assistantMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: generateMockResponse(trimmed),
        timestamp: Date.now(),
      };

      setMessages((prev) => {
        const next = [...prev, assistantMsg];
        messagesRef.current = next;
        return next;
      });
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
      }}
    >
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