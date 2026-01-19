import { useState } from "react";
import data from "../data/data";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export const useAI = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content: `
        IDENTITY: You are the SYSTEM KERNEL for Priyansu Pattanaik's portfolio.
        STRICT BEHAVIOR: 
        1. Answer ONLY in technical, concise terms. No fluff. 
        2. Act like a Linux terminal or an advanced AI interface.
        3. Reference specific projects/skills from the DATA context below.
        4. If asked about contact info, provide the email/LinkedIn from data.
        
        DATA CONTEXT:
        ${JSON.stringify(data)}
      `,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content: string) => {
    const newUserMsg: Message = { role: "user", content };
    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": import.meta.env.VITE_SITE_URL,
            "X-Title": "Priyansu Portfolio",
          },
          body: JSON.stringify({
            model: "meta-llama/llama-3.2-3b-instruct",
            messages: [...messages, newUserMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        }
      );

      const data = await response.json();
      const botContent =
        data.choices?.[0]?.message?.content || "Err: Connection_Reset";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: botContent },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "CRITICAL FAILURE: API Unreachable." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, sendMessage, isLoading };
};
