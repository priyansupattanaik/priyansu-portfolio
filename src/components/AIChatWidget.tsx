import React, { useRef, useEffect, useState } from "react";
import { useAI } from "../hooks/useAI";
import { Send, X, Cpu, Sparkles, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAIContext } from "../context/AIContext";
import data from "../data/data";

const TypingText = ({
  content,
  onComplete,
  onType,
}: {
  content: string;
  onComplete?: () => void;
  onType?: () => void;
  }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + content.charAt(index));
      index++;
      if (onType) onType();
      if (index >= content.length) {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, 12); // Snappy, clean typing speed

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
  const { messages, sendMessage, isLoading, clearChat } = useAI();
  const { isAIOpen, closeAI } = useAIContext();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Typing state tracking
  const [typedIndices, setTypedIndices] = useState<Record<number, boolean>>({});

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages, isAIOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };
  const filteredMsgs = messages.filter((m) => m.role !== "system");

  return (
    <AnimatePresence>
      {isAIOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAI}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-background border-l border-border shadow-2xl z-[70] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Cpu size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Ask Lea</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Clear Chat History"
                  className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground mr-1"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={closeAI}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-border relative"
            >
              {filteredMsgs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4">
                  <div className="p-4 rounded-full bg-primary/5 text-primary mb-2">
                    <Sparkles size={32} strokeWidth={1.5} />
                  </div>
                  <h4 className="font-medium">How can I help you?</h4>
                  <p className="text-sm text-muted-foreground">
                    Ask Lea about Priyansu's projects, skills, or experience.
                  </p>
                  <div className="grid grid-cols-1 gap-2 w-full max-w-xs mt-4">
                    {["Tell me about your projects", "What are your main skills?", "How can I contact you?"].map((q) => (
                      <button
                        key={q}
                        onClick={() => {
                          sendMessage(q);
                        }}
                        className="text-xs text-left p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                filteredMsgs.map((msg, idx) => {
                  const isLatestAssistant = msg.role === "assistant" && idx === filteredMsgs.length - 1;
                  return (
                    <div
                      key={idx}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-none px-4"
                            : "bg-muted text-foreground rounded-tl-none px-4"
                        }`}
                      >
                        {isLatestAssistant && !typedIndices[idx] ? (
                          <TypingText
                            content={msg.content}
                            onComplete={() => setTypedIndices((prev) => ({ ...prev, [idx]: true }))}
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
                  <div className="bg-muted p-3 rounded-2xl rounded-tl-none">
                     <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce delay-75" />
                      <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce delay-150" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-border bg-background"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="w-full bg-muted/50 border border-border rounded-full py-3 pl-4 pr-12 text-base focus:ring-1 focus:ring-primary focus:outline-none focus:border-primary transition-all"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="absolute right-1.5 w-10 h-10 flex items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-colors cursor-pointer"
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
