import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import ScrollToTopBtn from "./ScrollToTop";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-[100dvh] bg-[#FCFCFC] text-[#1F1F1F] font-sans relative flex flex-col selection:bg-saffron-100 selection:text-saffron-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-saffron-500 focus:text-white focus:rounded-full focus:text-sm font-mono shadow-md"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="relative isolate flex-grow w-full overflow-x-clip flow-root">
        {children}
      </main>
      <ScrollToTopBtn />
    </div>
  );
};

export default Layout;
