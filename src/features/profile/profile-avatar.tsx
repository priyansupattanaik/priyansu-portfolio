import Image from 'next/image';

import { profileAssets } from '@/config/assets';
import { siteConfig } from '@/content/site';
import { cssVars } from '@/lib/utils';

const AVATAR_SIZE_PX = 80;

export function ProfileAvatar() {
  return (
    <div className="hero-enter relative z-10 -mt-8 size-20 rounded-xl bg-background p-1" style={cssVars({ '--i': 0 })}>
      <Image
        src={profileAssets.avatar}
        alt={siteConfig.name}
        width={AVATAR_SIZE_PX}
        height={AVATAR_SIZE_PX}
        priority
        fetchPriority="high"
        sizes="80px"
        className="size-full rounded-lg object-cover ring-1 ring-foreground/10 ring-inset"
      />
    </div>
  );
}
