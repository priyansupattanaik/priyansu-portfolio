import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import MobileBottomNav from "./MobileBottomNav";
import ThreeDBackground from "./ui/ThreeDBackground";
import ScrollToTopBtn from "./ScrollToTop";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground font-sans relative flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-full focus:text-sm">
        Skip to content
      </a>
      <div className="grain-overlay" aria-hidden="true" />
      <ThreeDBackground />
      <Navbar />
      {/* pb-20 on mobile creates clearance for the fixed bottom nav */}
      <main id="main" className="relative isolate flex-grow w-full overflow-x-hidden flow-root pb-20 lg:pb-0">
        {children}
      </main>
      <MobileBottomNav />
      <ScrollToTopBtn />
    </div>
  );
};

export default Layout;
