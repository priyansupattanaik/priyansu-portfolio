import Image from "next/image";

export function Avatar({ alt, src }: { alt: string; src?: string }) {
  return (
    <span className="avatar-ring">
      {src ? (
        <Image className="avatar-img" src={src} alt={alt} width={64} height={64} unoptimized />
      ) : (
        <span className="avatar-fallback" role="img" aria-label={alt}>PP</span>
      )}
    </span>
  );
}
