import { useEffect, useRef, useState, useMemo, type CSSProperties } from "react";

import threeDPaperSource from "./sources/3d-paper.html?raw";
import certificateSource from "./sources/3d-paper-certificate.html?raw";
import japaneseSource from "./sources/3d-paper-japanese.html?raw";
import siteOfTheYearSource from "./sources/3d-paper-site-of-the-year.html?raw";

export type ThreeDPaperVariant = "original" | "site-of-the-year" | "japanese" | "certificate";

export type CertificateData = {
  id?: string;
  title: string;
  issuer: string;
  recipient?: string;
  date?: string;
  verificationUrl?: string;
  credentialId?: string;
  watermark?: string;
  category?: string;
};

export type ThreeDPaperProps = {
  className?: string;
  style?: CSSProperties;
  variant?: ThreeDPaperVariant;
  certificateData?: CertificateData;
  onReady?: () => void;
};

const sources: Record<ThreeDPaperVariant, string> = {
  original: threeDPaperSource,
  "site-of-the-year": siteOfTheYearSource,
  japanese: japaneseSource,
  certificate: certificateSource,
};

const titles: Record<ThreeDPaperVariant, string> = {
  original: "3D Paper",
  "site-of-the-year": "3D Paper — Site of the Year",
  japanese: "3D Paper — 認定証",
  certificate: "3D Paper — Certificate",
};

export function ThreeDPaper({
  className = "",
  style,
  variant = "original",
  certificateData,
  onReady,
}: ThreeDPaperProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const latestCertRef = useRef(certificateData);
  latestCertRef.current = certificateData;

  const postCertToIframe = () => {
    if (variant === "certificate" && latestCertRef.current && iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          { type: "SET_CERTIFICATE", certificate: latestCertRef.current },
          "*"
        );
      } catch (err) {
        console.warn("Could not postMessage to ThreeDPaper iframe:", err);
      }
    }
  };

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "CERTIFICATE_READY" || e.data?.type === "3D_PAPER_READY") {
        setReady(true);
        postCertToIframe();
        onReady?.();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onReady]);

  useEffect(() => {
    postCertToIframe();
  }, [certificateData, variant]);

  const srcDocContent = useMemo(() => {
    let source = sources[variant];
    const initialData = certificateData || latestCertRef.current;
    if (variant === "certificate" && initialData) {
      const injection = `<script>window.__INITIAL_CERT__ = ${JSON.stringify(initialData)};</script>`;
      source = source.replace("<meta charset=\"utf-8\">", `<meta charset="utf-8">\n${injection}`);
    }
    return source;
  }, [variant]);

  return (
    <div
      ref={hostRef}
      className={`threeui-background three-d-paper${className ? ` ${className}` : ""}`}
      role="group"
      aria-label="Interactive translucent 3D paper certificate"
      data-state={ready ? "ready" : "loading"}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#08080a",
        pointerEvents: "auto",
        ...style,
      }}
    >
      {hasMounted ? (
        <iframe
          ref={iframeRef}
          title={titles[variant]}
          srcDoc={srcDocContent}
          sandbox="allow-scripts allow-same-origin"
          loading="eager"
          onLoad={() => {
            setReady(true);
            postCertToIframe();
            onReady?.();
          }}
          style={{
            position: "absolute",
            inset: 0,
            display: "block",
            width: "100%",
            height: "100%",
            border: 0,
            background: "#08080a",
            opacity: 1,
            pointerEvents: "auto",
          }}
        />
      ) : null}
    </div>
  );
}

