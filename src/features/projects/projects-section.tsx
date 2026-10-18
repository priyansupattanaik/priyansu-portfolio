import { Panel, PanelContent, PanelHeader, PanelTitle } from '@/components/layout/panel';
import { ProjectItem } from '@/features/projects/project-item';
import { projects } from '@/content/projects';
import { MAX_REVEAL_INDEX } from '@/lib/utils';

export function ProjectsSection() {
  return (
    <Panel id="projects">
      <PanelHeader>
        <PanelTitle id="projects-title">Projects</PanelTitle>
      </PanelHeader>
      <PanelContent>
        <div className="projects-list">
          {projects.map((project, index) => (
            <div key={project.name} className={index > 0 ? 'project-row border-t border-line' : 'project-row'}>
              <ProjectItem project={project} revealIndex={Math.min(index, MAX_REVEAL_INDEX)} />
            </div>
          ))}
        </div>
      </PanelContent>
    </Panel>
  );
}
