import { useEffect, useState } from "react";
import { Wifi, Globe, Clock, Battery } from "lucide-react";

const StatusFooter = () => {
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState<string>("Initializing...");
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

    // Location Fetcher with Error Handling
    const fetchLocation = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/");
        if (!response.ok) throw new Error("Blocked");
        const data = await response.json();
        setLocation(`${data.city}, ${data.country_name}`);
      } catch (error) {
        // If blocked by AdBlocker/CSP, default to a generic "Secure" status
        setLocation("Unknown / Secure Proxy");
      }
    };

    fetchLocation();

    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-card/80 backdrop-blur-md border-t border-border px-4 py-1 flex items-center justify-between text-[10px] md:text-xs font-mono text-muted-foreground uppercase tracking-widest hidden md:flex">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>SYSTEM_ONLINE</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe size={12} />
          <span>{location}</span>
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
