import React, { ReactNode } from "react";
import Navbar from "./Navbar";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#1C1C1C] flex flex-col font-sans selection:bg-[#F08A4B]/20 selection:text-[#1C1C1C]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#1C1C1C] focus:text-white focus:rounded-md focus:text-sm font-mono shadow-md"
      >
        Skip to content
      </a>
      <Navbar />
      <main
        id="main"
        className="flex-grow w-full max-w-[1080px] mx-auto px-6 sm:px-8 space-y-20 sm:space-y-32"
      >
        {children}
      </main>
    </div>
  );
};

export default Layout;
