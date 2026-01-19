import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Lock, Terminal, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Check if already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate("/admin");
    });
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast.success("Access Granted: Welcome back, Admin.");
      navigate("/admin");
    } catch (error: any) {
      toast.error(error.message || "Access Denied");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black/90 p-4 relative overflow-hidden">
      {/* Background Matrix Effect (Subtle) */}
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full relative z-10"
      >
        <div className="border border-white/10 bg-black/60 backdrop-blur-xl p-8 rounded-sm shadow-2xl">
          <div className="flex items-center gap-2 mb-8 text-blue-500">
            <Terminal size={24} />
            <h1 className="text-xl font-mono font-bold tracking-wider">
              SYSTEM_ACCESS
            </h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Admin_ID (Email)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 p-3 rounded-sm text-white font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                placeholder="admin@system.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Passphrase
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 p-3 rounded-sm text-white font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                placeholder="••••••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-mono py-3 rounded-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />{" "}
                  Authenticating...
                </>
              ) : (
                <>
                  <Lock size={16} /> INITIALIZE_SESSION
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/5 flex items-start gap-3 text-xs text-muted-foreground/60 font-mono">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <p>
              Restricted Area. Unauthorized access attempts are logged and
              monitored. IP address recorded.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
