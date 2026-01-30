import { useState } from "react";
import data from "../data/data";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

// DATA COMPRESSOR: Reduces payload size by ~70% to prevent Rate Limits
const createMiniContext = (originalData: any) => {
  return {
    user: {
      name: originalData.personalInfo.name,
      title: originalData.personalInfo.title,
      contact: originalData.personalInfo.email,
      bio: originalData.personalInfo.description
        ? originalData.personalInfo.description.slice(0, 300)
        : "",
    },
    skills: originalData.skills.map((cat: any) => ({
      category: cat.name,
      items: cat.skills.map((s: any) => s.name).join(", "),
    })),
    projects: originalData.projects.slice(0, 6).map((p: any) => ({
      // Limit to top 6 projects
      name: p.name,
      tech: p.technologies.join(", "),
      desc: p.description ? p.description.slice(0, 150) : "",
    })),
    experience: originalData.experience.map((e: any) => ({
      role: e.title,
      company: e.company,
      years: e.duration,
    })),
  };
};

export const useAI = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content: string) => {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "ERR: API_KEY_MISSING. Check System Config.",
        },
      ]);
      return;
    }

    const newUserMsg: Message = { role: "user", content };
    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      // 1. Compress Data
      const miniData = createMiniContext(data);

      // 2. Build System Prompt
      const systemPrompt = `
        IDENTITY: System Kernel for Priyansu Pattanaik.
        STRICT MODE: Concise, Technical, No Fluff.
        CONTEXT: ${JSON.stringify(miniData)}
      `;

      // 3. Limit History (System + Last 2 messages + New Message)
      // This ensures we never send a massive conversation history
      const recentHistory = messages.slice(-2);
      const apiMessages = [
        { role: "system", content: systemPrompt },
        ...recentHistory,
        newUserMsg,
      ];

      // 4. Call API
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // CURRENT ACTIVE MODEL
            model: "llama-3.3-70b-versatile",
            messages: apiMessages,
            temperature: 0.6,
            max_tokens: 1024,
          }),
        },
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Rate Limit. Please wait 10s.");
        }
        const errData = await response.json();
        throw new Error(
          `API Error: ${errData.error?.message || response.status}`,
        );
      }

      const resData = await response.json();
      const botContent =
        resData.choices?.[0]?.message?.content || "Err: No_Data";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: botContent },
      ]);
    } catch (error: any) {
      console.error("AI Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `ERR: ${error.message || "Connection Failed"}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, sendMessage, isLoading };
};
