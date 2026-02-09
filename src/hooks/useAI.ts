import { useState } from "react";
import Groq from "groq-sdk";
import data from "../data/data";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

// Initialize Groq client
const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true 
});

// --- Mock Response Logic (Fallback) ---
const generateMockResponse = (input: string): string => {
  const lowerInput = input.toLowerCase();
  
  if (lowerInput.includes("project") || lowerInput.includes("work") || lowerInput.includes("build")) {
    const projectNames = data.projects.map((p: any) => p.name).join(", ");
    return `(Offline Mode) I've worked on several exciting projects, including ${projectNames}. You can view more details in the Projects section!`;
  }
  
  if (lowerInput.includes("skill") || lowerInput.includes("stack") || lowerInput.includes("tech")) {
    // @ts-ignore
    const techStack = data.skills.flatMap((s: any) => s.skills.map(skill => skill.name)).slice(0, 5).join(", ");
    return `(Offline Mode) My technical stack includes ${techStack}, and more. I'm always learning new technologies!`;
  }
  
  if (lowerInput.includes("contact") || lowerInput.includes("email") || lowerInput.includes("hire") || lowerInput.includes("reach")) {
    return `(Offline Mode) You can reach me at ${data.personalInfo.email}. I'm always open to new opportunities!`;
  }
  
  if (lowerInput.includes("experience") || lowerInput.includes("job") || lowerInput.includes("history")) {
    return `(Offline Mode) I have experience working as a ${data.personalInfo.title}. Check out the Experience section for my full work history.`;
  }

  if (lowerInput.includes("hello") || lowerInput.includes("hi") || lowerInput.includes("hey")) {
    return `(Offline Mode) Hello! I'm Priyansu's AI assistant. How can I help you today?`;
  }

  return "(Offline Mode) I'm currently unable to access the cloud, but I'm trained on Priyansu's portfolio data. Ask me about projects, skills, experience, or contact info!";
};

const createSystemPrompt = (): string => {
  const skills = data.skills.flatMap(cat => cat.skills.map(s => s.name)).join(", ");
  const projects = data.projects.map(p => `${p.name} (${p.technologies.join(", ")})`).join("; ");
  
  return `
    You are Priyansu's AI Assistant.
    Your goal is to answer questions about Priyansu Pattanaik based on his portfolio data.
    
    Here is the context about Priyansu:
    - Name: ${data.personalInfo.name}
    - Title: ${data.personalInfo.title}
    - Summary: ${data.personalInfo.description}
    - Email: ${data.personalInfo.email}
    - LinkedIn: ${data.socialLinks.find(l => l.id === "linkedin")?.url}
    
    - Skills: ${skills}
    
    - Projects: ${projects}
    
    - Experience: ${data.experience.map(e => `${e.title} at ${e.company} (${e.duration})`).join("; ")}

    Guidelines:
    - Be concise, professional, and friendly.
    - If asked about something not in the data, say "I don't have that information right now, but you can contact Priyansu directly."
    - Do not make up facts.
    - Keep answers short (under 3 sentences) unless asked for details.
  `;
};

export const useAI = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content: string) => {
    const newUserMsg: Message = { role: "user", content };
    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const systemPrompt = createSystemPrompt();
      
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content })),
          { role: "user", content }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 1024,
      });

      const botContent = chatCompletion.choices[0]?.message?.content || "I couldn't generate a response.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: botContent },
      ]);
    } catch (error: any) {
      console.warn("Groq API failed, falling back to mock:", error);
      
      const fallbackResponse = generateMockResponse(content);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: fallbackResponse,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, sendMessage, isLoading };
};
