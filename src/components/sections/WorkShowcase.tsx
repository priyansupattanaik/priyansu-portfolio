"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Project, ProjectCategory } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { triggerHaptic } from "@/lib/haptics";
import { ProjectLogo } from "./ProjectLogo";
import { WorkMedia } from "./WorkMedia";

type FilterOption = "All" | ProjectCategory;

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: "All", label: `All (${projects.length})` },
  { id: "LLM & Agents", label: "LLM & Agents" },
  { id: "Vision & RAG", label: "Vision & RAG" },
  { id: "Security & Tools", label: "Security & Tools" },
];

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getMobileServerSnapshot() {
  return false;
}

function WorkLinks({ project }: { project: Project }) {
  return (
    <div className="work-card-links" onClick={(event) => event.stopPropagation()}>
      {project.repo ? (
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dark-glass btn-github btn-sm btn-icon-only"
          aria-label={`${project.name} on GitHub`}
        >
          <GitHubMark />
        </a>
      ) : null}
      {project.live ? (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dark-glass btn-sm"
          aria-label={`${project.name} live site`}
        >
          Live ↗
        </a>
      ) : null}
    </div>
  );
}

function WorkDetails({ project, onClose }: { project: Project | null; onClose: () => void }) {
  return (
    <BottomSheet
      open={project !== null}
      onClose={onClose}
      titleId={project ? `sheet-title-${project.slug}` : undefined}
      ariaLabel={project ? project.name : "Project details"}
      className="work-bottom-sheet"
    >
      {project ? (
        <div className="work-sheet-content">
          <header className="work-sheet-head">
            <div className="work-card-meta-row">
              <span className="mono-num">{project.numeral}</span>
              <span className="mono-tag work-category-pill">{project.category}</span>
            </div>
            <div className="work-card-title-row">
              <ProjectLogo project={project} />
              <h2 id={`sheet-title-${project.slug}`} className="work-sheet-title">
                {project.name}
              </h2>
            </div>
          </header>
          <div className="work-sheet-body">
            <div className="work-preview-shell">
              <div className="work-preview-bar" aria-hidden="true">
                <span className="work-preview-dot" />
                <span className="work-preview-dot" />
                <span className="work-preview-dot" />
                <span className="work-preview-url">{project.name}</span>
              </div>
              <div className="work-preview-media">
                <WorkMedia key={`modal-${project.slug}`} project={project} active armed />
              </div>
            </div>

            <p className="work-sheet-caption">{project.caption}</p>

            {project.stack.length > 0 ? (
              <div className="tag-row" aria-label="Tech stack">
                {project.stack.map((tech) => (
                  <span key={tech} className="mono-tag">{tech}</span>
                ))}
              </div>
            ) : null}

            {project.scenes
              .filter((scene) => scene.lines.length > 0)
              .map((scene) => (
                <div key={scene.label} className="work-sheet-scene">
                  <p className="work-sheet-label">HOW IT WORKS</p>
                  <ul className="work-sheet-list">
                    {scene.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}

            <div className="work-sheet-actions">
              <WorkLinks project={project} />
              {project.caseStudy ? (
                <Link
                  href={`/work/${project.slug}`}
                  className="btn-primary-white btn-sm"
                  onClick={onClose}
                >
                  Case Study →
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </BottomSheet>
  );
}

export function WorkShowcase() {
  const [filter, setFilter] = useState<FilterOption>("All");
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getMobileServerSnapshot,
  );

  const visible =
    filter === "All"
      ? projects
      : projects.filter((p) => p.category === filter);

  const featured = visible.filter((p) => p.featured);
  const restAll = visible.filter((p) => !p.featured);
  const hideRestOnMobile = isMobile && filter === "All" && !showAllMobile;
  const rest = hideRestOnMobile ? [] : restAll;

  const openDetails = (project: Project) => {
    triggerHaptic(10);
    setSelected(project);
  };

  return (
    <div className="work-showcase">
      <div className="filter-pills" role="tablist" aria-label="Filter projects by category">
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`filter-pill ${active ? "is-active" : ""}`}
              onClick={() => {
                triggerHaptic(8);
                setFilter(item.id);
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {featured.length > 0 ? (
        <div className="work-featured-grid">
          {featured.map((project) => (
            <article key={project.slug} className="glass-card work-featured-card">
              <div className="work-card-head">
                <div className="work-card-meta-row">
                  <span className="mono-num">{project.numeral}</span>
                  <span className="mono-tag work-category-pill">{project.category}</span>
                </div>
                <div className="work-card-title-row">
                  <ProjectLogo project={project} />
                  <h3 className="work-card-title">{project.name}</h3>
                </div>
              </div>

              <div className="work-preview-shell">
                <div className="work-preview-bar" aria-hidden="true">
                  <span className="work-preview-dot" />
                  <span className="work-preview-dot" />
                  <span className="work-preview-dot" />
                  <span className="work-preview-url">{project.slug}</span>
                </div>
                <div className="work-preview-media">
                  <WorkMedia key={`${project.slug}-${filter}`} project={project} active armed />
                </div>
              </div>

              <p className="work-card-desc">{project.caption}</p>

              <div className="tag-row">
                {project.stack.slice(0, 5).map((tech) => (
                  <span key={tech} className="mono-tag">{tech}</span>
                ))}
                {project.stack.length > 5 ? (
                  <span className="mono-tag">+{project.stack.length - 5}</span>
                ) : null}
              </div>

              <div className="work-card-foot">
                <WorkLinks project={project} />
                <div className="work-card-ctas">
                  {project.caseStudy ? (
                    <Link href={`/work/${project.slug}`} className="btn-dark-glass btn-sm">
                      Case Study
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    className="btn-primary-white btn-sm"
                    onClick={() => openDetails(project)}
                  >
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {rest.length > 0 ? (
        <div className="work-archive-grid">
          {rest.map((project) => (
            <article key={project.slug} className="glass-card work-archive-card">
              <div className="work-card-head">
                <div className="work-card-meta-row">
                  <span className="mono-num">{project.numeral}</span>
                  <span className="mono-tag work-category-pill">{project.category}</span>
                </div>
                <div className="work-card-title-row">
                  <h3 className="work-card-title">{project.name}</h3>
                </div>
              </div>

              <div className="work-preview-shell work-preview-compact">
                <div className="work-preview-media">
                  <WorkMedia key={`${project.slug}-${filter}`} project={project} active armed />
                </div>
              </div>

              <p className="work-card-desc">{project.caption}</p>

              <div className="tag-row">
                {project.stack.slice(0, 4).map((tech) => (
                  <span key={tech} className="mono-tag">{tech}</span>
                ))}
              </div>

              <div className="work-card-foot">
                <WorkLinks project={project} />
                <div className="work-card-ctas">
                  {project.caseStudy ? (
                    <Link href={`/work/${project.slug}`} className="btn-dark-glass btn-sm">
                      Case Study
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    className="btn-dark-glass btn-sm"
                    onClick={() => openDetails(project)}
                  >
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {hideRestOnMobile && restAll.length > 0 ? (
        <div className="work-mobile-expand">
          <button
            type="button"
            className="btn-dark-glass"
            onClick={() => {
              triggerHaptic(8);
              setShowAllMobile(true);
            }}
          >
            Show all {projects.length} projects
          </button>
        </div>
      ) : null}

      <WorkDetails project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
