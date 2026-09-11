import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import AIChatWidget from "./AIChatWidget";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary relative flex flex-col">
      <Navbar />
      <AIChatWidget />

      <main className="relative isolate flex-grow w-full overflow-x-hidden flow-root">
        {children}
      </main>
    </div>
  );
};

export default Layout;
