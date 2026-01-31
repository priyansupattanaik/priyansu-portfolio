import { useState } from "react";
import data from "../data/data";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

// DATA COMPRESSOR: Reduces payload size by ~70%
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
    const newUserMsg: Message = { role: "user", content };
    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      // 1. Prepare Context
      const miniData = createMiniContext(data);
      const systemPrompt = `
        IDENTITY: System Kernel for Priyansu Pattanaik.
        STRICT MODE: Concise, Technical, No Fluff.
        CONTEXT: ${JSON.stringify(miniData)}
      `;

      // 2. Prepare Message History
      const recentHistory = messages.slice(-2);
      const apiMessages = [
        { role: "system", content: systemPrompt },
        ...recentHistory,
        newUserMsg,
      ];

      // 3. Call Secure Backend Function
      // Note: In local dev, this requires 'netlify dev'.
      // In production, it uses the deployed function.
      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(
            "Backend function not found. Use 'netlify dev' or deploy.",
          );
        }
        throw new Error("Failed to connect to AI Kernel");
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
