import Image from 'next/image';
import { GraduationCap } from 'lucide-react';

import { Panel, PanelContent, PanelHeader, PanelTitle, RevealItem } from '@/components/layout/panel';
import { Entry } from '@/components/ui/entry';
import { profileAssets } from '@/config/assets';
import { education } from '@/content/education';

const EDUCATION_ICON_SIZE_PX = 24;

function getEducationLogo(institution: string): string | null {
  if (institution.includes('CDAC') || institution.includes('Centre for Development of Advanced Computing')) {
    return profileAssets.cdacLogo;
  }
  if (institution.includes('Trident')) {
    return profileAssets.tridentLogo;
  }
  return null;
}

export function EducationSection() {
  return (
    <Panel id="education">
      <PanelHeader>
        <PanelTitle id="education-title">Education</PanelTitle>
      </PanelHeader>
      <PanelContent>
        {education.map((item, index) => {
          const logo = getEducationLogo(item.institution);

          return (
            <RevealItem key={item.degree} index={index} divided={index > 0}>
              <Entry
                iconTileClassName={logo ? 'bg-white border-border' : undefined}
                icon={
                  logo ? (
                    <Image
                      src={logo}
                      alt={`${item.institution} logo`}
                      width={EDUCATION_ICON_SIZE_PX}
                      height={EDUCATION_ICON_SIZE_PX}
                      className="size-6 rounded-xs object-contain"
                    />
                  ) : (
                    <GraduationCap aria-hidden className="size-4" />
                  )
                }
                title={item.degree}
                subtitle={item.institution}
                meta={[
                  { value: item.period, mono: true },
                  { value: item.location },
                ]}
              />
            </RevealItem>
          );
        })}
      </PanelContent>
    </Panel>
  );
}
