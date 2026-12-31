"use client";

import { useEffect, useState } from "react";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import { scrollPageTo } from "@/lib/scrollPage";

type SkillGroup = (typeof skillGroups)[number];
type Project = (typeof projects)[number];

const projectBySlug = new Map(projects.map((project) => [project.slug, project]));

function proofProjects(group: SkillGroup): Project[] {
  const slugs = group.proof ?? [];
  return slugs.flatMap((slug) => {
    const project = projectBySlug.get(slug);
    return project ? [project] : [];
  });
}

function revealProof(slugs: readonly string[]) {
  if (typeof window === "undefined" || slugs.length === 0) return;
  window.dispatchEvent(new CustomEvent("portfolio:proof", { detail: { slugs } }));
  const first =
    document.querySelector<HTMLElement>(`#work [data-project="${slugs[0]}"]`) ??
    document.getElementById("work");
  if (!first) return;
  scrollPageTo(first, "nav");
}

function clearProof() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("portfolio:proofclear"));
}

export function SkillsBoard({ groups }: { groups: typeof skillGroups }) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const onProofClear = () => setSelected(null);
    window.addEventListener("portfolio:proofclear", onProofClear);
    return () => window.removeEventListener("portfolio:proofclear", onProofClear);
  }, []);

  return (
    <div
      className="skill-spec-table"
      role="group"
      aria-label="Skill domains and the Work projects that prove them"
    >
      {groups.map((group) => {
        const active = selected === group.id;
        const proofs = proofProjects(group);
        return (
          <button
            key={group.id}
            type="button"
            className="skill-spec-row skill-spec-button"
            aria-pressed={active}
            data-active={active ? "true" : "false"}
            data-skill-group={group.title}
            onClick={() => {
              if (active) {
                setSelected(null);
                clearProof();
                return;
              }
              setSelected(group.id);
              revealProof(group.proof ?? []);
            }}
          >
            {active ? <span className="skill-row-bar" aria-hidden="true" /> : null}
            <span className="skill-spec-head">
              <span className="skill-spec-title">{group.title}</span>
              <span className="skill-spec-count" aria-label={`${group.items.length} skills`}>
                {String(group.items.length).padStart(2, "0")}
              </span>
            </span>
            <span className="skill-spec-items">
              {group.items.map((name, itemIdx) => (
                <span key={name} className="skill-spec-item">
                  {itemIdx > 0 ? (
                    <span className="skill-spec-sep" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span>{name}</span>
                </span>
              ))}
            </span>
            <span className="skill-spec-proof">
              <span className="skill-spec-proof-label">Proven in</span>
              {proofs.map((project, idx) => (
                <span key={project.slug} className="skill-spec-proof-item">
                  {idx > 0 ? (
                    <span className="skill-spec-proof-sep" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span className="skill-spec-proof-num">{project.numeral}</span> {project.name}
                </span>
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
