import { useState, useRef, useEffect } from "react";
import { useAI } from "../hooks/useAI";
import { Terminal, Send, Minimize2, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AIChatWidget = () => {
  const { messages, sendMessage, isLoading } = useAI();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            // OPTIMIZATION: Matches the global "snappy" feel of the site
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="mb-4 w-[90vw] md:w-[400px] h-[500px] bg-card/95 backdrop-blur-xl border border-border rounded-lg shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-border bg-secondary/50">
              <div className="flex items-center gap-2 text-primary">
                <Cpu size={16} />
                <span className="text-xs font-mono font-bold tracking-wider">
                  SYSTEM_KERNEL_V1
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Minimize2 size={16} />
              </button>
            </div>

            {/* Chat Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-sm scrollbar-thin scrollbar-thumb-border"
            >
              {messages
                .filter((m) => m.role !== "system")
                .map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-md ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground border border-border"
                      }`}
                    >
                      <span className="text-[10px] opacity-70 block mb-1 uppercase">
                        {msg.role === "user" ? "> USR" : "> KERNEL"}
                      </span>
                      {msg.content}
                    </div>
                  </div>
                ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted border border-border p-3 rounded-md">
                    <span className="animate-pulse text-primary">
                      Processing...
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-border bg-secondary/30 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter command..."
                className="flex-1 bg-transparent border-none text-foreground font-mono text-sm focus:ring-0 focus:outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="text-primary hover:text-primary/80 disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`h-14 w-14 rounded-full flex items-center justify-center shadow-lg border border-border backdrop-blur-md transition-all ${
          isOpen
            ? "bg-destructive/10 text-destructive border-destructive/30"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {isOpen ? <Minimize2 size={24} /> : <Terminal size={24} />}
      </motion.button>
    </div>
  );
};

export default AIChatWidget;
