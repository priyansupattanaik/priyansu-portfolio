import { Panel, PanelContent, PanelHeader } from '@/components/layout/panel';
import { Button } from '@/components/ui/button';
import { cssVars } from '@/lib/utils';

export default function NotFound() {
  return (
    <Panel ariaLabel="Page not found">
      <PanelHeader>
        <h1 className="hero-enter text-heading text-foreground" style={cssVars({ '--i': 0 })}>
          Page not found
        </h1>
      </PanelHeader>
      <PanelContent>
        <div className="hero-enter p-4" style={cssVars({ '--i': 1 })}>
          <Button href="/" variant="secondary">
            Return to Home
          </Button>
        </div>
      </PanelContent>
    </Panel>
  );
}
