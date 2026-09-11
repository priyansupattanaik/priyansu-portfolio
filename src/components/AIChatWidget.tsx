import React, { useRef, useEffect, useState } from "react";
import { Send, X, Cpu, Sparkles, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAIContext } from "../context/AIContext";

const TypingText = ({
  content,
  onComplete,
  onType,
}: {
  content: string;
  onComplete?: () => void;
  onType?: () => void;
}) => {
  const [displayedText, setDisplayedText] = useState(() => {
    try {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return content;
    } catch {
      // ignore
    }
    return "";
  });

  useEffect(() => {
    try {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        setDisplayedText(content);
        if (onComplete) onComplete();
        return;
      }
    } catch {
      // fall through to animation
    }
    let index = displayedText.length;
    // Chunked typing to avoid per-char setState + layout thrash on long answers.
    const interval = setInterval(() => {
      index += 3;
      setDisplayedText(content.slice(0, index));
      if (onType) onType();
      if (index >= content.length) {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, 24);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  return (
    <p className="text-sm leading-relaxed">
      {displayedText}
      {displayedText.length < content.length && (
        <span className="inline-block w-1.5 h-3.5 ml-1 bg-primary animate-pulse align-middle" />
      )}
    </p>
  );
};

const AIChatWidget = () => {
  const { messages, sendMessage, isLoading, clearChat, isAIOpen, closeAI } =
    useAIContext();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [typedMessageIds, setTypedMessageIds] = useState<Set<string>>(() => {
    return new Set(messages.filter((m) => m.role === "assistant").map((m) => m.id));
  });

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAIOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  const handleClearChat = () => {
    clearChat();
    setTypedMessageIds(new Set());
  };

  return (
    <AnimatePresence>
      {isAIOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAI}
            className="fixed inset-0 bg-background/60 backdrop-blur-md z-[60]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="fixed inset-0 sm:inset-y-0 sm:left-auto sm:right-0 h-[100dvh] w-full sm:w-[min(100%,400px)] glass sm:border-l border-white/10 shadow-glass-hover z-[70] flex flex-col overflow-hidden safe-top safe-bottom"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Cpu size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Ask Lea</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    AI Assistant
                    {messages.length > 0 && (
                      <span className="text-[10px] text-glass-secondary ml-1">
                        · {messages.length} saved
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleClearChat}
                  title="Clear Chat History"
                  aria-label="Clear chat history"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors duration-glass text-glass-secondary hover:text-foreground mr-1"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={closeAI}
                  aria-label="Close AI assistant"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors duration-glass"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-border relative"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4">
                  <div className="p-4 rounded-full bg-primary/5 text-primary mb-2">
                    <Sparkles size={32} strokeWidth={1.5} />
                  </div>
                  <h4 className="font-medium">How can I help you?</h4>
                  <p className="text-sm text-glass-secondary">
                    Ask Lea about Priyansu's projects, skills, or experience. Your
                    conversation is saved locally.
                  </p>
                  <div className="grid grid-cols-1 gap-2 w-full max-w-xs mt-4">
                    {[
                      "Tell me about your projects",
                      "What are your main skills?",
                      "How can I contact you?",
                    ].map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-xs text-left p-3 rounded-lg glass-badge hover:border-primary/30 transition-all duration-glass ease-glass active:scale-[0.98]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const shouldType =
                    msg.role === "assistant" && !typedMessageIds.has(msg.id);

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl ${
                          msg.role === "user"
                            ? "bg-primary/90 text-primary-foreground rounded-tr-none px-4 shadow-glass-glow border border-primary/30"
                            : "glass text-foreground rounded-tl-none px-4"
                        }`}
                      >
                        {shouldType ? (
                          <TypingText
                            content={msg.content}
                            onComplete={() =>
                              setTypedMessageIds((prev) => new Set(prev).add(msg.id))
                            }
                            onType={scrollToBottom}
                          />
                        ) : (
                          <p className="text-sm leading-relaxed">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="glass p-3 rounded-2xl rounded-tl-none">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce delay-75" />
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce delay-150" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-white/10 bg-white/5 shrink-0"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 2000))}
                  placeholder="Type a message..."
                  maxLength={2000}
                  autoComplete="off"
                  className="w-full glass-input rounded-full py-3 pl-4 pr-12 text-base min-h-11"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="absolute right-1.5 w-10 h-10 flex items-center justify-center rounded-full glass-btn-primary disabled:opacity-50 cursor-pointer"
                >
                  <Send size={16} strokeWidth={1.5} />
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AIChatWidget;
