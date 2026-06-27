import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import AIChatWidget from "./AIChatWidget";

interface LayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, hideNavbar = false }) => {
  return (
    <div className="min-h-[100dvh] text-foreground font-sans selection:bg-primary/30 selection:text-primary relative flex flex-col">
      <div className="fixed inset-0 z-[-20] glass-gradient-bg pointer-events-none" />

      {!hideNavbar && <Navbar />}
      <AIChatWidget />

      <main className="relative flex-grow w-full overflow-x-hidden flow-root">
        {children}
      </main>
    </div>
  );
};

export default Layout;