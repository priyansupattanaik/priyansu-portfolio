"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { Button } from "@/components/ui/Button";
import { WorkMedia } from "./WorkMedia";

const countLabel = String(projects.length).padStart(2, "0");

function WorkLinks({ project }: { project: Project }) {
  return (
    <div className="link-row work-actions" onClick={(event) => event.stopPropagation()}>
      {project.repo ? (
        <Button href={project.repo} external tone="card" icon className="repo-btn" ariaLabel={`${project.name} on GitHub`}>
          <GitHubMark />
        </Button>
      ) : null}
      {project.live ? (
        <Button href={project.live} external tone="card" ariaLabel={`${project.name} live site`}>
          Live
        </Button>
      ) : null}
    </div>
  );
}

function WorkFrame({ project, chrome }: { project: Project; chrome: boolean }) {
  return (
    <div className="work-frame" data-tone={project.tone}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
        {chrome ? <span className="work-chrome-title">{project.name}</span> : null}
      </div>
      <div className="work-stack">
        <WorkMedia project={project} active armed />
      </div>
    </div>
  );
}

function WorkCards() {
  return (
    <div className="work-cards" data-work-layout="cards">
      {projects.map((project) => (
        <article key={project.slug} className="lift work-card" data-sh="6" data-r="16">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f card-face">
            <header className="card-bar" data-tone={project.tone}>
              <span className="numeral">{project.numeral}</span>
              <Image
                className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
                src={project.logo}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                unoptimized
              />
              <h3 className="card-name">{project.name}</h3>
            </header>
            <div className="work-card-body">
              <WorkFrame project={project} chrome={false} />
              <p className="caption">{project.caption}</p>
              <WorkLinks project={project} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function WorkStage({
  active,
  motionOn,
  seen,
}: {
  active: number;
  motionOn: boolean;
  seen: readonly number[];
}) {
  const project = projects[active];
  return (
    <div className="work-stage">
      <div className="work-frame" data-tone={project.tone}>
        <div className="browser-bar" aria-hidden="true">
          <span className="browser-dot" />
          <span className="browser-dot" />
          <span className="browser-dot" />
          <span className="work-chrome-title">{project.name}</span>
        </div>
        <div className="work-stack">
          {projects.map((item, index) => (
            <WorkPanel
              key={item.slug}
              project={item}
              active={index === active}
              motionOn={motionOn}
              armed={seen.includes(index)}
              panelId={`work-panel-${item.slug}`}
              tabId={`work-tab-${item.slug}`}
            />
          ))}
        </div>
      </div>
      <p className="work-count">
        {project.numeral} / {countLabel}
      </p>
    </div>
  );
}

function WorkPanel({
  project,
  active,
  motionOn,
  armed,
  panelId,
  tabId,
}: {
  project: Project;
  active: boolean;
  motionOn: boolean;
  armed: boolean;
  panelId: string;
  tabId: string;
}) {
  return (
    <div
      className="work-panel"
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      inert={active ? undefined : true}
      aria-hidden={active ? undefined : true}
    >
      <div
        className="work-visual"
        data-active={active ? "true" : "false"}
        data-motion={motionOn && active ? "true" : "false"}
      >
        <WorkMedia project={project} active={active} armed={armed || project.cover === "copilot"} />
      </div>
    </div>
  );
}

function WorkIndex({
  active,
  onSelect,
  onHover,
  tabRef,
}: {
  active: number;
  onSelect: (index: number, focus: boolean) => void;
  onHover: (index: number | null) => void;
  tabRef: (index: number, node: HTMLButtonElement | null) => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.getAttribute("role") !== "tab") return;
    const last = projects.length - 1;
    let next = active;
    if (event.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (event.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    onSelect(next, true);
  };

  return (
    <div className="work-index" role="tablist" aria-orientation="vertical" aria-label="Projects" onKeyDown={onKeyDown}>
      {projects.map((project, index) => {
        const selected = index === active;
        return (
          <div
            key={project.slug}
            className="work-row"
            data-tone={project.tone}
            data-active={selected ? "true" : "false"}
            onMouseEnter={() => onHover(index)}
            onMouseLeave={() => onHover(null)}
          >
            <button
              ref={(node) => tabRef(index, node)}
              id={`work-tab-${project.slug}`}
              className="work-tab"
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`work-panel-${project.slug}`}
              aria-describedby={selected ? `work-desc-${project.slug}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(index, false)}
            >
              <span className="numeral">{project.numeral}</span>
              <Image
                className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
                src={project.logo}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                unoptimized
              />
              <span className="card-name work-title">{project.name}</span>
            </button>
            <div className="work-reveal" inert={selected ? undefined : true}>
              <div className="work-reveal-inner">
                <p className="work-desc" id={`work-desc-${project.slug}`}>
                  {project.caption}
                </p>
                <WorkLinks project={project} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WorkDesktop() {
  const [active, setActive] = useState(0);
  const [motionOn, setMotionOn] = useState(false);
  const [seen, setSeen] = useState<number[]>([0]);
  const activeRef = useRef(0);
  const fineHover = useRef(false);
  const hoverTimer = useRef<number | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => {
      fineHover.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => () => {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
  }, []);

  const clearHover = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const select = (index: number, focus: boolean) => {
    clearHover();
    setSeen((current) => (current.includes(index) ? current : [...current, index]));
    if (activeRef.current !== index) {
      activeRef.current = index;
      setMotionOn(true);
      setActive(index);
    }
    if (focus) {
      window.requestAnimationFrame(() => tabs.current[index]?.focus());
    }
  };

  const hover = (index: number | null) => {
    clearHover();
    if (index === null || !fineHover.current) return;
    hoverTimer.current = window.setTimeout(() => select(index, false), 90);
  };

  return (
    <div className="work-board" data-work-layout="index">
      <WorkIndex
        active={active}
        onSelect={select}
        onHover={hover}
        tabRef={(index, node) => {
          tabs.current[index] = node;
        }}
      />
      <WorkStage active={active} motionOn={motionOn} seen={seen} />
    </div>
  );
}

export function WorkShowcase() {
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setWide(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  if (wide === null) return <div className="work-pending" aria-hidden="true" />;
  return wide ? <WorkDesktop /> : <WorkCards />;
}
