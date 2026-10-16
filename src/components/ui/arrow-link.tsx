import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ArrowLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  external?: boolean;
  children: React.ReactNode;
}

/**
 * ArrowLink primitive with animated arrow and growing underline.
 * Inline mono label 14px, arrow translates x 0->4px on hover (250ms ease-entrance).
 */
export function ArrowLink({
  href,
  external = false,
  className,
  children,
  ...props
}: ArrowLinkProps) {
  const isExternal = external || href.startsWith("http") || href.startsWith("mailto:");

  const content = (
    <span className="group relative inline-flex items-center gap-1.5 font-mono text-[14px] text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--accent)]">
      <span className="relative">
        {children}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-[1px] w-full origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
        />
      </span>
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-0.5" />
    </span>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("inline-flex items-center", className)}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={cn("inline-flex items-center", className)} {...props}>
      {content}
    </Link>
  );
}
