import Image from 'next/image';

import { Panel, PanelContent, PanelHeader, PanelTitle, RevealItem } from '@/components/layout/panel';
import { TiltCard } from '@/components/motion/tilt-card';
import { Entry } from '@/components/ui/entry';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tag } from '@/components/ui/tag';
import { profileAssets } from '@/config/assets';
import { experience } from '@/content/experience';

const INDOPLUS_ICON_SIZE_PX = 24;

export function ExperienceSection() {
  return (
    <Panel id="experience">
      <PanelHeader>
        <PanelTitle id="experience-title">Experience</PanelTitle>
      </PanelHeader>
      <PanelContent>
        {experience.map((item, index) => (
          <RevealItem key={item.company} index={index} divided={index > 0}>
            <TiltCard>
              <Entry
              disclosure
              iconTileClassName="bg-white border-border"
              icon={
                <Image
                  src={profileAssets.indoplusLogo}
                  alt={`${item.company} logo`}
                  width={INDOPLUS_ICON_SIZE_PX}
                  height={INDOPLUS_ICON_SIZE_PX}
                  className="size-6 rounded-xs object-contain"
                />
              }
              title={
                <span className="flex flex-wrap items-center gap-2">
                  <span>{item.role}</span>
                  <span className="text-meta font-normal text-muted-foreground">{item.company}</span>
                  {item.status ? <StatusBadge variant="completed">{item.status}</StatusBadge> : null}
                </span>
              }
              meta={[
                { value: item.period, mono: true },
                { value: item.duration, mono: true },
                { value: item.location },
              ]}
            >
              <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-subtle-foreground">
                {item.bullets.map((bullet) => (
                  <li key={bullet} className="text-body text-muted-foreground">
                    {bullet}
                  </li>
                ))}
              </ul>
              <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
                {item.tech.map((tech) => (
                  <Tag key={tech}>{tech}</Tag>
                ))}
              </ul>
              </Entry>
            </TiltCard>
          </RevealItem>
        ))}
      </PanelContent>
    </Panel>
  );
}
