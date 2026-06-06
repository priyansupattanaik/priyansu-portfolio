import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import AIChatWidget from "./AIChatWidget";
import { FallingPattern } from "./ui/falling-pattern";

interface LayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, hideNavbar = false }) => {
  return (
    <div className="min-h-screen text-foreground font-sans selection:bg-blue-500/30 selection:text-blue-500 relative flex flex-col">
      {/* Base dark background overlay beneath WebGL */}
      <div className="fixed inset-0 z-[-20] bg-background pointer-events-none" />

      {/* Falling Pattern background */}
      <FallingPattern className="pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_80%,transparent_100%)]" />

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
