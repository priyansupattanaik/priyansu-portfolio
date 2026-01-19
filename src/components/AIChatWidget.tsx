import { useState, useRef, useEffect } from "react";
import { useAI } from "../hooks/useAI";
import { Terminal, Send, Minimize2, Maximize2, Cpu } from "lucide-react";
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
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[90vw] md:w-[400px] h-[500px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-2 text-blue-400">
                <Cpu size={16} />
                <span className="text-xs font-mono font-bold tracking-wider">
                  SYSTEM_KERNEL_V1
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/50 hover:text-white transition-colors"
              >
                <Minimize2 size={16} />
              </button>
            </div>

            {/* Chat Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-sm scrollbar-thin scrollbar-thumb-white/10"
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
                          ? "bg-blue-600/20 border border-blue-500/30 text-blue-100"
                          : "bg-white/5 border border-white/10 text-gray-300"
                      }`}
                    >
                      <span className="text-[10px] opacity-50 block mb-1 uppercase">
                        {msg.role === "user" ? "> USR" : "> KERNEL"}
                      </span>
                      {msg.content}
                    </div>
                  </div>
                ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-md">
                    <span className="animate-pulse text-blue-400">
                      Processing...
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-white/10 bg-white/5 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter command..."
                className="flex-1 bg-transparent border-none text-white font-mono text-sm focus:ring-0 focus:outline-none placeholder:text-white/20"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="text-blue-400 hover:text-blue-300 disabled:opacity-50"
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
        className={`h-14 w-14 rounded-full flex items-center justify-center shadow-lg border border-white/10 backdrop-blur-md transition-all ${
          isOpen
            ? "bg-red-500/20 text-red-400 border-red-500/30"
            : "bg-blue-600 text-white"
        }`}
      >
        {isOpen ? <Minimize2 size={24} /> : <Terminal size={24} />}
      </motion.button>
    </div>
  );
};

export default AIChatWidget;
