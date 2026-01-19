import { useState, useEffect } from "react";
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
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Small delay to prevent flashing on cached images
    const timer = setTimeout(() => setShouldRender(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={cn("relative overflow-hidden bg-white/5", containerClassName)}
    >
      {/* Loading Skeleton */}
      <div
        className={cn(
          "absolute inset-0 bg-zinc-800/50 animate-pulse transition-opacity duration-500",
          isLoaded ? "opacity-0" : "opacity-100",
        )}
      />

      {/* The Image */}
      {shouldRender && (
        <img
          src={src}
          alt={alt}
          className={cn(
            "transition-all duration-700 ease-in-out",
            isLoaded
              ? "opacity-100 scale-100 blur-0"
              : "opacity-0 scale-105 blur-sm",
            className,
          )}
          onLoad={() => setIsLoaded(true)}
          {...props}
        />
      )}
    </div>
  );
};

export default ProgressiveImage;
