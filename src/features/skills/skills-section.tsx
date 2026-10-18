import { SkillMark } from '@/components/icons/skill-marks';
import { Panel, PanelContent, PanelHeader, PanelTitle } from '@/components/layout/panel';
import { Tag } from '@/components/ui/tag';
import { skills } from '@/content/skills';
import { cn, cssVars, MAX_REVEAL_INDEX } from '@/lib/utils';

const INDEX_PAD_LENGTH = 2;

export function SkillsSection() {
  return (
    <Panel id="skills">
      <PanelHeader>
        <PanelTitle id="skills-title">Skills</PanelTitle>
      </PanelHeader>
      <PanelContent>
        <dl>
          {skills.map((group, index) => (
            <div
              key={group.label}
              data-reveal-item
              style={cssVars({ '--reveal-index': Math.min(index, MAX_REVEAL_INDEX) })}
              className={cn('grid gap-2 p-4 sm:skills-columns', index > 0 && 'border-t border-line')}
            >
              <dt className="flex items-baseline gap-2">
                <span className="font-mono text-label text-subtle-foreground tabular-nums">
                  {String(index + 1).padStart(INDEX_PAD_LENGTH, '0')}
                </span>
                <span className="font-mono text-label uppercase text-muted-foreground">{group.label}</span>
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <Tag key={item} mark={<SkillMark name={item} />}>
                      {item}
                    </Tag>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </PanelContent>
    </Panel>
  );
}
