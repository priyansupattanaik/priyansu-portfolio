import { Panel, PanelContent } from '@/components/layout/panel';
import { QuoteCarousel } from '@/features/contact/quote-carousel';

export function ContactSection() {
  return (
    <Panel id="contact" aria-label="Quotes">
      <PanelContent>
        <div className="p-4">
          <QuoteCarousel />
        </div>
      </PanelContent>
    </Panel>
  );
}
