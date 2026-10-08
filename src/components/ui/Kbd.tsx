import { useEffect, useState } from "react";

export default function Kbd() {
  const [mac, setMac] = useState(false);
  useEffect(() => {
    setMac(navigator.platform.includes("Mac"));
  }, []);
  return <span className="kbd t-meta">{mac ? "⌘K" : "Ctrl K"}</span>;
}
