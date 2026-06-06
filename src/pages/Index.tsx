import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Terminal,
  Folder,
  Briefcase,
  Award,
  Sparkles,
  Layers,
  Monitor,
  Heart,
  ExternalLink,
  LucideIcon,
} from "lucide-react";
import Layout from "../components/Layout";
import Home from "../components/Home";
import ThemeToggle from "../components/ThemeToggle";
import IconContainer from "../components/ui/IconContainer";
import { useAIContext } from "../context/AIContext";

// Lazy Load Sections
const About = lazy(() => import("../components/About"));
const Skills = lazy(() => import("../components/Skills"));
const Projects = lazy(() => import("../components/Projects"));
const Experience = lazy(() => import("../components/Experience"));
const Certifications = lazy(() => import("../components/Certifications"));
const Footer = lazy(() => import("../components/Footer"));
const ScrollToTop = lazy(() => import("../components/ScrollToTop"));

const SectionLoader = () => (
  <div className="w-full h-full flex items-center justify-center min-h-[150px]">
    <div className="h-1 w-24 bg-primary/10 overflow-hidden rounded-full">
      <div className="h-full bg-primary/50 animate-progress origin-left" />
    </div>
  </div>
);

// App Definition Interface
interface AppDef {
  id: string;
  title: string;
  shortcutLabel: string;
  icon: LucideIcon;
  defaultLeft: number;
  defaultTop: number;
}

const apps: AppDef[] = [
  {
    id: "about",
    title: "About Me",
    shortcutLabel: "about_me.txt",
    icon: User,
    defaultLeft: 140,
    defaultTop: 100,
  },
  {
    id: "skills",
    title: "Skills",
    shortcutLabel: "skills.sh",
    icon: Terminal,
    defaultLeft: 180,
    defaultTop: 140,
  },
  {
    id: "projects",
    title: "Projects",
    shortcutLabel: "projects.app",
    icon: Folder,
    defaultLeft: 220,
    defaultTop: 120,
  },
  {
    id: "experience",
    title: "Experience",
    shortcutLabel: "career.log",
    icon: Briefcase,
    defaultLeft: 260,
    defaultTop: 160,
  },
  {
    id: "certifications",
    title: "Certifications",
    shortcutLabel: "certs.zip",
    icon: Award,
    defaultLeft: 300,
    defaultTop: 135,
  },
];

// Draggable Floating Window Component
const WindowFrame = ({
  id,
  title,
  isOpen,
  isMinimized,
  isMaximized,
  zIndex,
  defaultLeft,
  defaultTop,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  children,
}: {
  id: string;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  defaultLeft: number;
  defaultTop: number;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  children: React.ReactNode;
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maximized = isMaximized || isMobile;

  if (!isOpen || isMinimized) return null;

  return (
    <motion.div
      drag={!maximized}
      dragHandleClassName="window-drag-handle"
      dragMomentum={false}
      dragElastic={0}
      onMouseDown={onFocus}
      style={{
        zIndex,
        left: maximized ? 0 : `${defaultLeft}px`,
        top: maximized ? 48 : `${defaultTop}px`,
      }}
      className={`fixed ${
        maximized
          ? "inset-x-0 top-12 bottom-20 rounded-none border-none w-full"
          : "w-full max-w-[680px] h-[480px] rounded-xl border border-white/10 shadow-2xl"
      } bg-background/70 backdrop-blur-xl flex flex-col overflow-hidden transition-all duration-300 ease-out`}
      initial={maximized ? {} : { scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
    >
      {/* Title Bar */}
      <div className="window-drag-handle flex items-center justify-between px-4 py-2 bg-muted/40 border-b border-border select-none cursor-move">
        {/* Traffic Lights */}
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors flex items-center justify-center text-[7px] text-red-950 font-bold relative cursor-pointer after:absolute after:-inset-3 after:content-['']"
            title="Close"
          >
            ✕
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 transition-colors flex items-center justify-center text-[7px] text-yellow-950 font-bold font-mono relative cursor-pointer after:absolute after:-inset-3 after:content-['']"
            title="Minimize"
          >
            ―
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMaximize();
            }}
            className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition-colors flex items-center justify-center text-[7px] text-green-950 font-bold font-mono relative cursor-pointer after:absolute after:-inset-3 after:content-['']"
            title="Maximize"
          >
            ⤢
          </button>
        </div>

        {/* Title */}
        <span className="text-[10px] font-mono font-bold tracking-wider text-muted-foreground uppercase">
          {title}
        </span>

        {/* Centering layout offset */}
        <div className="w-12" />
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-border">
        {children}
      </div>
    </motion.div>
  );
};

const Index = () => {
  const { openAI } = useAIContext();
  const [isOSMode, setIsOSMode] = useState(() => localStorage.getItem("layout_mode") === "os");
  const [currentTime, setCurrentTime] = useState("");

  // App Visibility & Positioning States
  const [openApps, setOpenApps] = useState<Record<string, boolean>>({
    about: true,
  });
  const [minimizedApps, setMinimizedApps] = useState<Record<string, boolean>>({});
  const [maximizedApps, setMaximizedApps] = useState<Record<string, boolean>>({});
  const [focusedApp, setFocusedApp] = useState<string>("about");
  const [appZIndices, setAppZIndices] = useState<Record<string, number>>({
    about: 10,
    skills: 1,
    projects: 1,
    experience: 1,
    certifications: 1,
  });
  const [topZIndex, setTopZIndex] = useState(10);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    document.title = "Priyansu Pattanaik | Portfolio";

    // Setup digital clock
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateTime();
    const clockInterval = setInterval(updateTime, 1000);

    // Synchronize mode switch event
    const handleModeChange = () => {
      setIsOSMode(localStorage.getItem("layout_mode") === "os");
    };
    window.addEventListener("layoutModeChanged", handleModeChange);

    // Responsive check
    const handleResize = () => {
      setIsMobileDevice(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      clearInterval(clockInterval);
      window.removeEventListener("layoutModeChanged", handleModeChange);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Lock document scroll in OS Mode
  useEffect(() => {
    if (isOSMode) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOSMode]);

  const focusApp = (id: string) => {
    setFocusedApp(id);
    setTopZIndex((prev) => {
      const nextZ = prev + 1;
      setAppZIndices((prevZIndices) => ({
        ...prevZIndices,
        [id]: nextZ,
      }));
      return nextZ;
    });
  };

  const openApp = (id: string) => {
    if (id === "chat") {
      openAI();
      return;
    }
    setOpenApps((prev) => ({ ...prev, [id]: true }));
    setMinimizedApps((prev) => ({ ...prev, [id]: false }));
    focusApp(id);
  };

  const closeApp = (id: string) => {
    setOpenApps((prev) => ({ ...prev, [id]: false }));
  };

  const minimizeApp = (id: string) => {
    setMinimizedApps((prev) => ({ ...prev, [id]: true }));
  };

  const toggleMaximizeApp = (id: string) => {
    setMaximizedApps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAppFromDock = (id: string) => {
    if (id === "chat") {
      openAI();
      return;
    }

    const isOpen = openApps[id];
    const isMinimized = minimizedApps[id];
    const isFocused = focusedApp === id;

    if (!isOpen) {
      openApp(id);
    } else if (isMinimized) {
      setMinimizedApps((prev) => ({ ...prev, [id]: false }));
      focusApp(id);
    } else if (isFocused) {
      minimizeApp(id);
    } else {
      focusApp(id);
    }
  };

  const switchToScrollMode = () => {
    localStorage.setItem("layout_mode", "scroll");
    window.dispatchEvent(new Event("layoutModeChanged"));
  };

  return (
    <Layout hideNavbar={isOSMode}>
      {isOSMode ? (
        <div className="fixed inset-0 h-screen w-screen overflow-hidden flex flex-col z-[10]">
          {/* WebGL desktop background behind status bar */}
          <div className="absolute inset-0 z-[-10] pointer-events-none">
            <Home />
          </div>

          {/* Top Status Bar */}
          <div className="h-12 bg-background/50 backdrop-blur-md border-b border-border flex items-center justify-between px-6 z-50 select-none">
            <div className="flex items-center gap-3">
              <span className="font-brand font-bold italic tracking-tighter text-sm flex items-center gap-0.5">
                Priyansu<span className="text-primary">OS</span>
              </span>
              <span className="text-[9px] font-mono text-muted-foreground bg-muted border border-border px-1.5 py-0.5 rounded">
                v1.0.0
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={switchToScrollMode}
                className="text-[10px] font-mono font-bold tracking-wider uppercase bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-3 py-1 rounded-full transition-all flex items-center gap-1.5 cursor-pointer"
                title="Switch back to standard scrolling view"
              >
                <Layers size={10} />
                <span>Scroll Mode</span>
              </button>

              <ThemeToggle />

              <span className="text-xs font-mono font-bold text-muted-foreground">
                {currentTime}
              </span>
            </div>
          </div>

          {/* Desktop Canvas Workspace */}
          <div className="flex-1 relative p-6 mt-2 overflow-hidden">
            {/* Desktop Shortcuts */}
            <div className="absolute left-6 top-6 grid grid-cols-1 gap-6 justify-items-center select-none z-10">
              {apps.map((app) => {
                const Icon = app.icon;
                return (
                  <div
                    key={app.id}
                    onDoubleClick={() => openApp(app.id)}
                    onClick={() => {
                      if (isMobileDevice) {
                        openApp(app.id);
                      }
                    }}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group w-20 text-center"
                  >
                    <IconContainer className="w-11 h-11 bg-background/55 border border-white/10 rounded-xl group-hover:bg-primary/10 transition-colors">
                      <Icon size={18} strokeWidth={1.5} className="text-foreground group-hover:text-primary transition-colors" />
                    </IconContainer>
                    <span className="text-[9px] font-mono tracking-wide text-muted-foreground group-hover:text-foreground transition-colors break-words max-w-full truncate">
                      {app.shortcutLabel}
                    </span>
                  </div>
                );
              })}

              {/* Chat Shortcut */}
              <div
                onClick={openAI}
                className="flex flex-col items-center gap-1.5 cursor-pointer group w-20 text-center"
              >
                <IconContainer className="w-11 h-11 bg-primary/10 border border-primary/20 rounded-xl hover:bg-primary/20 transition-colors">
                  <Sparkles size={18} strokeWidth={1.5} className="text-primary" />
                </IconContainer>
                <span className="text-[9px] font-mono tracking-wide text-primary/80 group-hover:text-primary transition-colors truncate">
                  lea_ai.exe
                </span>
              </div>
            </div>

            {/* Draggable Windows Workspace */}
            <Suspense fallback={<SectionLoader />}>
              <AnimatePresence>
                {apps.map((app) => (
                  <WindowFrame
                    key={app.id}
                    id={app.id}
                    title={app.title}
                    isOpen={openApps[app.id]}
                    isMinimized={minimizedApps[app.id]}
                    isMaximized={maximizedApps[app.id]}
                    zIndex={appZIndices[app.id]}
                    defaultLeft={app.defaultLeft}
                    defaultTop={app.defaultTop}
                    onClose={() => closeApp(app.id)}
                    onMinimize={() => minimizeApp(app.id)}
                    onMaximize={() => toggleMaximizeApp(app.id)}
                    onFocus={() => focusApp(app.id)}
                  >
                    {app.id === "about" && <About />}
                    {app.id === "skills" && <Skills />}
                    {app.id === "projects" && <Projects />}
                    {app.id === "experience" && <Experience />}
                    {app.id === "certifications" && <Certifications />}
                  </WindowFrame>
                ))}
              </AnimatePresence>
            </Suspense>
          </div>

          {/* Frosted Dock */}
          <div className="h-20 flex items-center justify-center pb-4 select-none z-50">
            <div className="flex items-end gap-3 px-4 py-2 rounded-2xl bg-background/40 backdrop-blur-xl border border-white/10 shadow-2xl h-14">
              {apps.map((app) => {
                const Icon = app.icon;
                const isOpen = openApps[app.id];
                const isMinimized = minimizedApps[app.id];
                const isFocused = focusedApp === app.id && isOpen && !isMinimized;

                return (
                  <div key={app.id} className="relative flex flex-col items-center">
                    <button
                      onClick={() => toggleAppFromDock(app.id)}
                      className={`flex items-center justify-center w-11 h-11 rounded-xl border transition-all duration-300 transform hover:-translate-y-1 cursor-pointer ${
                        isFocused
                          ? "bg-primary/10 border-primary/20 text-primary"
                          : "bg-muted/30 border-transparent hover:border-white/10 text-muted-foreground hover:text-foreground"
                      }`}
                      title={app.title}
                    >
                      <Icon size={18} strokeWidth={1.5} />
                    </button>
                    {isOpen && (
                      <span
                        className={`absolute -bottom-1.5 w-1 h-1 rounded-full ${
                          isMinimized ? "bg-muted-foreground/60" : "bg-primary animate-pulse"
                        }`}
                      />
                    )}
                  </div>
                );
              })}

              <div className="w-[1px] h-6 bg-border/50 self-center mx-1" />

              {/* Chat Dock Link */}
              <div className="relative flex flex-col items-center">
                <button
                  onClick={openAI}
                  className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                  title="Ask Lea (AI Assistant)"
                >
                  <Sparkles size={18} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Scrollable Layout Mode */}
          <Home />
          
          <Suspense fallback={<SectionLoader />}>
            <About />
            <Skills />
            <Projects />
            <Experience />
            <Certifications />
            <Footer />
            <ScrollToTop />
          </Suspense>
        </>
      )}
    </Layout>
  );
};

export default Index;
