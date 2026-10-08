import { useState } from "react";
import IconCheck from "../icons/IconCheck";
import IconCopy from "../icons/IconCopy";
import IconButton from "./IconButton";

export default function CopyButton({ value, size = 32 }: { value: string; size?: number }) {
  const [copied, setCopied] = useState(false);
  const icon = size <= 24 ? 14 : 16;
  return (
    <IconButton
      size={size}
      label={copied ? "Email copied" : "Copy email"}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        }).catch(() => {});
      }}
    >
      <span className="copy-swap" data-on={copied ? "true" : "false"}>
        <IconCopy size={icon} />
        <IconCheck size={icon} />
      </span>
      <span className="visually-hidden" aria-live="polite">
        {copied ? "Email copied" : ""}
      </span>
    </IconButton>
  );
}
