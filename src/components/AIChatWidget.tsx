import React, { useRef, useEffect, useState } from "react";
import { Send, X, Sparkles, Trash2, ArrowRight, Terminal, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAIContext } from "../context/useAIContext";
import { MessageAction } from "../context/ai-types";
import BloubCloudMascot from "./mascot/BloubCloudMascot";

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
      // fall through
    }
    let index = displayedText.length;
    const interval = setInterval(() => {
      index += 4;
      setDisplayedText(content.slice(0, index));
      if (onType) onType();
      if (index >= content.length) {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, 20);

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
  const { messages, sendMessage, isLoading, clearChat, isAIOpen, closeAI, executeAction } =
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

  const handleActionClick = (action: MessageAction) => {
    executeAction(action);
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
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
            className="fixed inset-0 sm:inset-y-0 sm:left-auto sm:right-0 h-[100dvh] w-full sm:w-[min(100%,420px)] bg-card border-l border-border shadow-2xl z-[70] flex flex-col overflow-hidden safe-top safe-bottom"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center p-0.5">
                  <BloubCloudMascot
                    size={42}
                    state={isLoading ? "thinking" : "idle"}
                    lookAtPointer={true}
                    interactive={true}
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-card" />
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                    Lea <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">AGENT</span>
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    Autonomous Portfolio Assistant
                    {messages.length > 0 && (
                      <span className="text-[10px] text-muted-foreground/70 ml-1">
                        · {messages.length} messages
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
                  className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={closeAI}
                  aria-label="Close AI assistant"
                  className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Messages body */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-border relative"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4">
                  <div className="p-4 rounded-2xl bg-primary/10 text-primary mb-1 border border-primary/20 shadow-sm animate-float-subtle">
                    <Sparkles size={28} strokeWidth={1.5} />
                  </div>
                  <h4 className="font-display text-lg font-bold">How can I assist you?</h4>
                  <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                    I am Lea, an autonomous agent trained on Priyansu's AI projects, skills, CDAC training, and experience. I can navigate, answer technical questions, or share his resume.
                  </p>
                  <div className="grid grid-cols-1 gap-2 w-full max-w-xs mt-2">
                    {[
                      "Tell me about Priyansu's AI projects",
                      "What is Career Copilot & Vision Guard?",
                      "What are his core GenAI skills?",
                      "Can I see his official resume?",
                      "What did he build at Indoplus?",
                    ].map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-xs text-left p-3 rounded-xl border border-border bg-card/60 hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 flex items-center justify-between group active:scale-[0.98] shadow-sm"
                      >
                        <span className="text-foreground/90 font-medium">{q}</span>
                        <ArrowRight size={13} className="text-primary opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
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
                      className={`flex flex-col ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      {/* Autonomous Tool Execution Badge */}
                      {msg.role === "assistant" && msg.toolCalls && msg.toolCalls.length > 0 && (
                        <div className="mb-2 max-w-[88%] p-2 rounded-xl bg-primary/10 border border-primary/25 shadow-xs text-xs">
                          <div className="flex items-center gap-1.5 font-mono text-primary font-semibold mb-1 text-[11px]">
                            <Terminal className="w-3.5 h-3.5" />
                            <span>Autonomous Tool Execution ({msg.toolCalls.length})</span>
                          </div>
                          <div className="space-y-1">
                            {msg.toolCalls.map((tc, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                                <span className="text-emerald-400 font-bold">✓</span>
                                <span className="text-foreground font-medium">{tc.tool}</span>
                                {tc.outputSummary && (
                                  <span className="text-primary/90 truncate max-w-[220px]">→ {tc.outputSummary}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        className={`max-w-[88%] p-3.5 rounded-2xl ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-none px-4 shadow-sm"
                            : "bg-muted/60 border border-border/80 text-foreground rounded-tl-none px-4 shadow-sm"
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
                          <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                        )}
                      </div>

                      {/* Interactive Agent Action Chips */}
                      {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                          {msg.actions.map((act, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleActionClick(act)}
                              className="text-[11px] font-mono px-2.5 py-1 rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm active:scale-95 flex items-center gap-1"
                            >
                              {act.type === "link" && <Globe className="w-3 h-3" />}
                              <span>{act.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted/60 border border-border/80 p-2.5 rounded-2xl rounded-tl-none flex items-center gap-2.5 shadow-sm">
                    <BloubCloudMascot size={32} state="thinking" lookAtPointer={false} interactive={false} />
                    <span className="text-xs text-muted-foreground font-mono">
                      Lea is reasoning & executing tools...
                    </span>
                    <span className="flex gap-1 ml-1">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-75" />
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-150" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-border bg-card shrink-0"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 2000))}
                  placeholder="Ask Lea about projects, skills, resume..."
                  maxLength={2000}
                  autoComplete="off"
                  className="w-full bg-muted/50 border border-border rounded-full py-3 pl-4 pr-12 text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="absolute right-1.5 w-9 h-9 flex items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-all active:scale-95 cursor-pointer shadow-sm"
                  aria-label="Send message"
                >
                  <Send size={15} strokeWidth={1.5} />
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
