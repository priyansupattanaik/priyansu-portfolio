import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import AIChatWidget from "./AIChatWidget";
import { DottedSurface } from "./ui/dotted-surface";

interface LayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, hideNavbar = false }) => {
  return (
    <div className="min-h-screen text-foreground font-sans selection:bg-blue-500/30 selection:text-blue-500 relative flex flex-col">
      {/* Base dark background overlay beneath WebGL */}
      <div className="fixed inset-0 z-[-20] bg-background pointer-events-none" />

      {/* Dotted Surface background */}
      <DottedSurface className="size-full" />

      {!hideNavbar && <Navbar />}
      <AIChatWidget />

      {/* Main content expands to fill space, pushing footer down */}
      <main className="relative flex-grow w-full overflow-x-hidden">
        {children}
      </main>
    </div>
  );
};

export default Layout;
