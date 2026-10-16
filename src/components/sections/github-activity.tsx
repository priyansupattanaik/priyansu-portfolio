"use client";

import React, { useEffect, useState } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { Card } from "@/components/ui/card";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Counter } from "@/components/motion/counter";
import { MANIFEST } from "@/data/content";

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface ApiResponse {
  total: {
    [year: string]: number;
  };
  contributions: ContributionDay[];
}

export function GitHubActivity() {
  const [data, setData] = useState<ContributionDay[]>([]);
  const [totalYear, setTotalYear] = useState<number>(0);
  const [publicRepos, setPublicRepos] = useState<number>(68);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const username = MANIFEST.profile.githubUsername;
    const cacheKey = `gh-contribs-${username}`;
    const cacheTimeKey = `gh-contribs-time-${username}`;

    try {
      const cached = localStorage.getItem(cacheKey);
      const cachedTime = localStorage.getItem(cacheTimeKey);
      const sixHours = 6 * 60 * 60 * 1000;

      if (cached && cachedTime && Date.now() - parseInt(cachedTime, 10) < sixHours) {
        const parsed = JSON.parse(cached);
        setData(parsed.contributions || []);
        const total = parsed.total?.lastYear ?? (parsed.contributions ? parsed.contributions.reduce((acc: number, d: ContributionDay) => acc + d.count, 0) : 0);
        if (total > 0) {
          setTotalYear(total);
        }
        return;
      }
    } catch {
      // Ignore cache read errors
    }

    // Fetch user info for actual public repo count
    fetch(`https://api.github.com/users/${username}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((user) => {
        if (user && typeof user.public_repos === "number") {
          setPublicRepos(user.public_repos);
        }
      })
      .catch(() => {});

    // Fetch from contributions API
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error("Network response error");
        return res.json() as Promise<ApiResponse>;
      })
      .then((res) => {
        if (res && res.contributions) {
          setData(res.contributions);
          const total = res.total?.lastYear ?? res.contributions.reduce((acc, d) => acc + d.count, 0);
          setTotalYear(total);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(res));
            localStorage.setItem(cacheTimeKey, Date.now().toString());
          } catch {
            // Ignore quota errors
          }
        }
      })
      .catch(() => {
        // Fallback: generate neutral fallback grid
        const days: ContributionDay[] = [];
        const now = new Date();
        for (let i = 180; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          days.push({
            date: d.toISOString().split("T")[0],
            count: 0,
            level: 0,
          });
        }
        setData(days);
      });
  }, []);

  // Display only the last ~24 weeks for a clean, dense aesthetic (approx 168 days)
  const recentDays = data.length > 175 ? data.slice(-175) : data;

  return (
    <section id="github" className="scroll-mt-24 py-[clamp(96px,12vw,160px)] border-b border-[var(--hairline)]">
      <div className="mx-auto max-w-[72rem] px-5 md:px-8">
        <SectionHeader
          index="03"
          label="Open Source"
          title="Verifiable code activity & contributions."
          description="Consistent engineering momentum, open-source repositories, and public version control."
        />

        <Card hoverEffect={false} className="p-6 md:p-8">
          {/* Top stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-8 border-b border-[var(--hairline)]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                Contributions (1Y)
              </p>
              <div className="mt-1">
                <Counter value={totalYear || 1506} suffix="+" className="text-[26px] md:text-[30px] text-[var(--text)]" />
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                Active Repositories
              </p>
              <div className="mt-1">
                <Counter value={publicRepos} suffix=" public" className="text-[26px] md:text-[30px] text-[var(--text)]" />
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                Primary Language
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[var(--accent)]" />
                <span className="font-mono text-[18px] font-medium text-[var(--text)]">Python / TS</span>
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                Code Grounding
              </p>
              <div className="mt-1">
                <Counter value={100} suffix="%" className="text-[26px] md:text-[30px] text-[var(--text)]" />
              </div>
            </div>
          </div>

          {/* Heatmap grid */}
          <div className="mt-8 relative" role="region" aria-label="GitHub Contributions Heatmap">
            <span className="sr-only">
              {totalYear} total contributions on GitHub in the past year
            </span>
            <div className="overflow-x-auto pb-4 pt-2">
              <div
                className="grid grid-rows-7 grid-flow-col gap-1.5 min-w-[680px]"
                onMouseLeave={() => setHoveredDay(null)}
              >
                {recentDays.map((day, i) => {
                  let bgColor = "var(--surface-2)";
                  if (day.level === 1 || day.count === 1) {
                    bgColor = "color-mix(in srgb, var(--accent) 25%, var(--surface-2))";
                  } else if (day.level === 2 || (day.count > 1 && day.count <= 3)) {
                    bgColor = "color-mix(in srgb, var(--accent) 50%, var(--surface-2))";
                  } else if (day.level === 3 || (day.count > 3 && day.count <= 6)) {
                    bgColor = "color-mix(in srgb, var(--accent) 75%, var(--surface-2))";
                  } else if (day.level >= 4 || day.count > 6) {
                    bgColor = "var(--accent)";
                  }

                  return (
                    <div
                      key={day.date + i}
                      style={{ backgroundColor: bgColor }}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                        setHoveredDay(day);
                      }}
                      className="h-[11px] w-[11px] rounded-[2px] transition-transform hover:scale-125 cursor-pointer"
                    />
                  );
                })}
              </div>
            </div>

            {/* Floating Tooltip */}
            {hoveredDay && (
              <div
                className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-[var(--radius-sm)] border border-[var(--hairline-strong)] bg-[var(--surface-3)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] shadow-lg"
                style={{
                  left: tooltipPos.x,
                  top: tooltipPos.y - 8,
                }}
              >
                <span className="text-[var(--accent)]">{hoveredDay.count}</span> contributions on{" "}
                <span className="text-[var(--text-muted)]">{hoveredDay.date}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[12px] text-[var(--text-faint)]">
              <span className="text-[11px] sm:hidden">← scroll horizontally to explore heatmap →</span>
              <div className="flex items-center gap-2 ml-auto">
                <span>Less</span>
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--surface-2)]" />
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 25%, var(--surface-2))" }} />
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 50%, var(--surface-2))" }} />
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 75%, var(--surface-2))" }} />
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent)]" />
                <span>More</span>
              </div>
            </div>
          </div>

          {/* Footer Line */}
          <div className="mt-6 pt-4 border-t border-[var(--hairline)] flex items-center justify-between font-mono text-[12px] text-[var(--text-faint)]">
            <span>@{MANIFEST.profile.githubUsername} on GitHub</span>
            <ArrowLink href={`https://github.com/${MANIFEST.profile.githubUsername}`} external>
              Open GitHub Profile
            </ArrowLink>
          </div>
        </Card>
      </div>
    </section>
  );
}
