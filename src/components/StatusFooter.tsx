import { useEffect, useState } from "react";
import { Wifi, ShieldCheck, Clock, Battery } from "lucide-react";

const StatusFooter = () => {
  const [time, setTime] = useState(new Date());
  const [latency, setLatency] = useState<number>(0);

  useEffect(() => {
    // Clock Timer
    const timer = setInterval(() => setTime(new Date()), 1000);

    // Latency Simulation (Calculated from page load)
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    setLatency(
      pageLoadTime > 0 ? pageLoadTime : Math.floor(Math.random() * 50) + 20,
    );

    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-card/80 backdrop-blur-md border-t border-border px-4 py-1 flex items-center justify-between text-[10px] md:text-xs font-mono text-muted-foreground uppercase tracking-widest hidden md:flex">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>SYSTEM_ONLINE</span>
        </div>
        {/* REPLACED: Removed ipapi fetch to prevent browser blocking errors */}
        <div className="flex items-center gap-2 text-green-500">
          <ShieldCheck size={12} />
          <span>SECURE_GATEWAY_V1</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Wifi size={12} />
          <span>{latency}ms</span>
        </div>
        <div className="flex items-center gap-2">
          <Battery size={12} />
          <span>100%</span>
        </div>
        <div className="flex items-center gap-2 text-primary">
          <Clock size={12} />
          <span>{time.toLocaleTimeString()}</span>
        </div>
      </div>
    </footer>
  );
};

export default StatusFooter;
