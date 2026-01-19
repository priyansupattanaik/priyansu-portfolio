import { useState, useEffect } from "react";
import { MapPin, Clock, Cpu, Wifi } from "lucide-react";
import data from "../data/data";

const StatusFooter = () => {
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState("LOCATING...");
  const [latency, setLatency] = useState(0);
  const [memory, setMemory] = useState(24); // Simulated heap usage

  // Time & Memory Simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      // Fluctuate memory between 20MB and 60MB for effect
      setMemory((prev) => {
        const change = Math.random() > 0.5 ? 1 : -1;
        return Math.min(Math.max(prev + change, 20), 60);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Location & Latency Check
  useEffect(() => {
    const start = Date.now();
    fetch("https://ipapi.co/json/")
      .then((res) => {
        setLatency(Date.now() - start);
        return res.json();
      })
      .then((data) => {
        if (data.city && data.country_code) {
          setLocation(`${data.city.toUpperCase()}, ${data.country_code}`);
        } else {
          setLocation("UNKNOWN_PROXY");
        }
      })
      .catch(() => {
        setLocation("OFFLINE_MODE");
        setLatency(0);
      });
  }, []);

  return (
    <footer className="w-full border-t border-white/10 bg-background/95 backdrop-blur-md z-40 relative">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
          {/* Left: System Identity */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>SYSTEM_ONLINE</span>
            </div>
            <span className="hidden md:inline text-white/10">|</span>
            <span>v2.0.4-BETA</span>
          </div>

          {/* Center: Copyright (Preserved from old footer) */}
          <div className="text-center opacity-50">
            © {new Date().getFullYear()} {data.personalInfo.name}.
            ALL_RIGHTS_RESERVED.
          </div>

          {/* Right: Live Telemetry */}
          <div className="flex items-center gap-4 md:gap-6 overflow-x-auto max-w-full no-scrollbar">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <MapPin size={10} className="text-blue-500" />
              <span>{location}</span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Clock size={10} className="text-blue-500" />
              <span>
                {time.toLocaleTimeString("en-US", {
                  hour12: false,
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <Cpu size={10} className="text-blue-500" />
              <span>MEM: {memory}MB</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <Wifi size={10} className="text-blue-500" />
              <span>{latency}ms</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default StatusFooter;
