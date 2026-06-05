import React from "react";
import { cn } from "@/lib/utils";

interface IconContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const IconContainer = ({
  children,
  className,
  ...props
}: IconContainerProps) => {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center p-3.5 rounded-xl border border-white/10 dark:border-white/5 bg-card/35 backdrop-blur-md text-primary transition-all duration-500 ease-out group-hover:scale-105 group-hover:border-primary/30 group-hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] shadow-inner",
        className
      )}
      {...props}
    >
      {/* Dynamic gradient overlay inside the badge */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-50 rounded-xl pointer-events-none" />
      
      {/* Icon Wrapper */}
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default IconContainer;
