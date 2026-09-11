import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProgressiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  containerClassName?: string;
}

const ProgressiveImage = ({
  className,
  containerClassName,
  alt,
  src,
  ...props
}: ProgressiveImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn("relative overflow-hidden bg-white/5", containerClassName)}
    >
      {/* Loading Skeleton */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-muted animate-pulse transition-opacity duration-500",
          isLoaded || hasError ? "opacity-0" : "opacity-100",
        )}
      />

      {/* The Image */}
      {!hasError && (
        <img
          {...props}
          src={src}
          alt={alt || ""}
          className={cn(
            "transition-all duration-700 ease-in-out",
            isLoaded
              ? "opacity-100 scale-100 blur-0"
              : "opacity-0 scale-105 blur-sm",
            className,
          )}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
        />
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-muted-foreground">
          Image unavailable
        </div>
      )}
    </div>
  );
};

export default ProgressiveImage;
