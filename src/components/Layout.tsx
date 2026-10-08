import type { ReactNode } from "react";
import Header from "./layout/Header";
import Footer from "./layout/Footer";
import Dock from "./layout/Dock";
import CommandMenu from "./ui/CommandMenu";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <div className="dock-spacer" />
      <Dock />
      <CommandMenu />
    </>
  );
}
