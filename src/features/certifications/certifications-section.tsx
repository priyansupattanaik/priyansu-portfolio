import { ArrowUpRight } from 'lucide-react';

import { CertMark, certIconTileClassName } from '@/components/icons/cert-marks';
import { Panel, PanelContent, PanelHeader, PanelTitle, RevealItem } from '@/components/layout/panel';
import { Entry } from '@/components/ui/entry';
import { ExternalLink } from '@/components/ui/external-link';
import { certifications } from '@/content/certifications';


export function CertificationsSection() {
  return (
    <Panel id="certifications">
      <PanelHeader>
        <PanelTitle id="certifications-title">Certifications</PanelTitle>
      </PanelHeader>
      <PanelContent>
        {certifications.map((item, index) => (
          <RevealItem key={`${item.name}-${item.issuer}`} index={index} divided={index > 0}>
            <Entry
              iconTileClassName={certIconTileClassName(item.issuer)}
              icon={<CertMark issuer={item.issuer} />}
              title={
                'url' in item && item.url ? (
                  <ExternalLink
                    href={item.url}
                    className="link-underline inline-flex items-center gap-1 rounded-xs"
                    ariaLabel={`${item.name} certificate (opens in new tab)`}
                  >
                    {item.name}
                    <ArrowUpRight aria-hidden className="link-arrow size-3" />
                  </ExternalLink>
                ) : (
                  item.name
                )
              }
              subtitle={item.issuer}
              meta={[{ value: item.date, mono: true }]}
            />
          </RevealItem>
        ))}
      </PanelContent>
    </Panel>
  );
}
