import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";

export function Avatar({ alt, src }: { alt: string; src?: string }) {
  const blur = src ? getBlurDataURL(src) : undefined;
  return (
    <span className="avatar-ring">
      {src ? (
        <Image
          className="avatar-img"
          src={src}
          alt={alt}
          width={64}
          height={64}
          sizes="64px"
          placeholder={blur ? "blur" : undefined}
          blurDataURL={blur}
        />
      ) : (
        <span className="avatar-fallback" role="img" aria-label={alt}>PP</span>
      )}
    </span>
  );
}
