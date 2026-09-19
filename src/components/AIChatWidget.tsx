import { useState, useRef, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  RotateCcw,
  Bot,
  User,
  ExternalLink,
  Terminal,
  Loader2,
  Minimize2,
} from "lucide-react";
import { LeaAgent, type AgentAction, type ToolExecutionRecord } from "../utils/lea-agent";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: AgentAction[];
  toolCalls?: ToolExecutionRecord[];
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "Explain Career Copilot's architecture",
  "What is Priyansu's RAG stack?",
  "Inspect Aegis Node on npm",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "init-1",
  role: "assistant",
  content:
    "Hello! I'm **Lea**, Priyansu Pattanaik's autonomous AI assistant. I can explain his project architectures, detail his RAG & multi-agent systems, or navigate his portfolio for you. How can I assist you today?",
  timestamp: new Date(),
  actions: [
    { label: "🚀 Career Copilot specs", type: "link", payload: "https://careercopilotai.vercel.app/" },
    { label: "📍 Shipped Projects", type: "navigate", payload: "projects" },
    { label: "📄 View Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
  ],
};

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, scrollToBottom]);

  // Handle Escape key to dismiss HUD
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Execute an agent action button
  const handleActionClick = useCallback((action: AgentAction) => {
    if (action.type === "navigate" && action.payload) {
      const el = document.getElementById(action.payload);
      if (el) {
        const offset = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 70);
        window.scrollTo({ top: offset, behavior: "smooth" });
        toast.info(`Navigated to ${action.payload} section`);
        if (window.innerWidth < 768) {
          setIsOpen(false);
        }
      }
    } else if ((action.type === "link" || action.type === "resume") && action.payload) {
      window.open(action.payload, "_blank", "noopener,noreferrer");
    } else if (action.type === "email" && action.payload) {
      window.location.href = `mailto:${action.payload}`;
    } else if (action.type === "theme" && action.payload) {
      const root = document.documentElement;
      if (action.payload === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
      } else {
        root.classList.add("light");
        root.classList.remove("dark");
      }
      toast.success(`Theme switched to ${action.payload}`);
    } else if (action.type === "palette" && action.payload) {
      toast.success(`Palette preference: ${action.payload}`);
    }
  }, []);

  // Send message to NVIDIA NIM or fallback client agent
  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || isLoading) return;

    setInput("");

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 1. Prepare history payload for API
      const conversationHistory = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let apiResponse: {
        choices?: Array<{ message?: { content?: string } }>;
        tool_calls?: ToolExecutionRecord[];
        actions?: AgentAction[];
      } | null = null;

      // Try endpoints: /.netlify/functions/chat then /api/chat
      const endpoints = ["/.netlify/functions/chat", "/api/chat"];
      for (const endpoint of endpoints) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 4000);
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: conversationHistory }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            if (data?.choices?.[0]?.message?.content) {
              apiResponse = data;
              break;
            }
          }
        } catch {
          // Continue to next endpoint or fallback
        }
      }

      // If backend responded with NIM result
      if (apiResponse && apiResponse.choices?.[0]?.message?.content) {
        const assistantMsg: ChatMessage = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: apiResponse.choices[0].message.content,
          toolCalls: apiResponse.tool_calls || [],
          actions: apiResponse.actions || [],
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        // Seamless fallback to client LeaAgent
        const clientResult = LeaAgent.processQuery(
          textToSend,
          messages.map((m) => ({ role: m.role, content: m.content }))
        );

        const assistantMsg: ChatMessage = {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: clientResult.content,
          toolCalls: clientResult.toolCalls || [],
          actions: clientResult.actions || [],
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch {
      // Last-resort offline fallback
      const fallbackResult = LeaAgent.processQuery(textToSend);
      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: fallbackResult.content,
        actions: fallbackResult.actions || [],
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([INITIAL_MESSAGE]);
    toast.info("Conversation reset");
  };

  // Simple Markdown inline parser for bold, code, links, and bullet points
  const renderMessageContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, lIdx) => {
      const trimmed = line.trim();
      const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("* ");
      const displayLine = isBullet ? trimmed.slice(2) : line;

      // Match markdown links [text](url), **bold**, and `code`
      const parts = displayLine.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);

      return (
        <div key={lIdx} className={trimmed === "" ? "h-2" : isBullet ? "flex items-start gap-1.5 mb-1.5 last:mb-0 pl-1" : "mb-1.5 last:mb-0"}>
          {isBullet && <span className="text-primary font-bold mt-0.5">•</span>}
          <div className="flex-1">
            {parts.map((part, pIdx) => {
              const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
              if (linkMatch) {
                return (
                  <a
                    key={pIdx}
                    href={linkMatch[2]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline underline-offset-2 hover:text-primary/80 font-medium inline-flex items-center gap-0.5"
                  >
                    <span>{linkMatch[1]}</span>
                    <ExternalLink size={10} />
                  </a>
                );
              }

              const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
              if (boldMatch) {
                return (
                  <strong key={pIdx} className="font-semibold text-foreground">
                    {boldMatch[1]}
                  </strong>
                );
              }

              const codeMatch = part.match(/^`([^`]+)`$/);
              if (codeMatch) {
                return (
                  <code key={pIdx} className="px-1.5 py-0.5 rounded bg-white/10 text-primary font-mono text-[10px]">
                    {codeMatch[1]}
                  </code>
                );
              }

              return <span key={pIdx}>{part}</span>;
            })}
          </div>
        </div>
      );
    });
  };

  return (
    <>
      {/* Floating HUD Trigger Button — Bottom-Right (mirrors ScrollToTop on bottom-left) */}
      <div className="fixed z-[65] right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))]">
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="group relative flex items-center gap-2 px-3.5 py-2.5 rounded-full backdrop-blur-xl bg-card/90 border border-primary/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] hover:border-primary/60 hover:shadow-[0_8px_32px_hsl(var(--primary)/0.25)] transition-all duration-300"
          aria-label={isOpen ? "Close Lea AI Assistant" : "Open Lea AI Assistant"}
          aria-expanded={isOpen}
        >
          {/* Pulsing indicator orb */}
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>

          <span className="flex items-center gap-1.5 text-xs font-mono font-medium text-foreground tracking-wide">
            <Sparkles size={13} className="text-primary group-hover:rotate-12 transition-transform duration-300" />
            <span>Lea AI</span>
          </span>
        </motion.button>
      </div>

      {/* Obsidian Dark-Glass Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="fixed z-[70] right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(7.5rem+env(safe-area-inset-bottom))] lg:bottom-[max(4.5rem,env(safe-area-inset-bottom))] w-[calc(100vw-2rem)] sm:w-[410px] h-[540px] max-h-[75vh] flex flex-col rounded-3xl backdrop-blur-2xl bg-black/90 border border-primary/25 shadow-2xl shadow-black/80 overflow-hidden"
            role="dialog"
            aria-label="Lea AI Assistant"
          >
            {/* Header: Obsidian Double-Bezel Architecture */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-primary/15 bg-card/40 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 border border-primary/30 text-primary">
                  <Bot size={16} />
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-black" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-display font-bold text-foreground tracking-tight">
                      Lea AI Assistant
                    </h3>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-primary/20 text-primary uppercase tracking-widest border border-primary/30">
                      NIM
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-muted-foreground/80 flex items-center gap-1">
                    <span className="h-1 w-1 rounded-full bg-emerald-400" />
                    <span>Llama 3.2 · Autonomous Agent</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                  title="Reset conversation"
                  aria-label="Reset conversation"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                  title="Minimize chat"
                  aria-label="Minimize chat"
                >
                  <Minimize2 size={14} />
                </button>
              </div>
            </div>

            {/* Scrollable Message History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans no-scrollbar">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  {/* Speaker Label */}
                  <div className="flex items-center gap-1 mb-1 text-[10px] font-mono text-muted-foreground/70">
                    {msg.role === "user" ? (
                      <>
                        <span>You</span>
                        <User size={10} />
                      </>
                    ) : (
                      <>
                        <Bot size={10} className="text-primary" />
                        <span className="text-primary">Lea</span>
                      </>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed text-xs ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground font-medium rounded-tr-sm shadow-md"
                        : "bg-card/80 text-foreground border border-white/10 rounded-tl-sm backdrop-blur-md shadow-inner"
                    }`}
                  >
                    {renderMessageContent(msg.content)}
                  </div>

                  {/* Tool Call Badges (if any) */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {msg.toolCalls.map((tool, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-mono bg-white/5 border border-white/10 text-muted-foreground"
                        >
                          <Terminal size={9} className="text-primary" />
                          <span>tool: {tool.tool}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Chips */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actions.map((action, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleActionClick(action)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200"
                        >
                          <span>{action.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing/Loading State */}
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground text-xs py-1">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Bot size={13} />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-card/60 border border-white/10 text-[11px] font-mono text-muted-foreground">
                    <Loader2 size={12} className="animate-spin text-primary" />
                    <span>Lea is reasoning with NIM...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Chips (displayed if not interacted yet or for fast discovery) */}
            <div className="px-3 pt-2 pb-1 border-t border-white/5 bg-card/20">
              <div className="flex items-center gap-1 mb-1.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/80">
                  Quick Prompts:
                </span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    disabled={isLoading}
                    className="whitespace-nowrap text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/5 hover:bg-primary/15 text-muted-foreground hover:text-primary border border-white/10 hover:border-primary/30 transition-all shrink-0"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-primary/15 bg-card/40 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Lea about Priyansu's AI projects..."
                disabled={isLoading}
                className="flex-1 px-3.5 py-2 text-xs font-mono rounded-full bg-white/5 border border-white/15 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 transition-colors"
                aria-label="Ask Lea AI"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/25"
                aria-label="Send query"
              >
                <Send size={13} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default memo(AIChatWidget);
