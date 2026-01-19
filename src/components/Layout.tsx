import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import StatusFooter from "./StatusFooter"; // Changed from Footer

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-blue-500/30 selection:text-blue-500 relative flex flex-col">
      {/* Background elements remain unchanged */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] md:blur-[120px] md:animate-pulse" />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px] md:blur-[120px] md:animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <Navbar />

      {/* Main content expands to fill space, pushing footer down */}
      <main className="relative flex-grow w-full overflow-x-hidden pt-20">
        {children}
      </main>

      <StatusFooter />
    </div>
  );
};

export default Layout;
