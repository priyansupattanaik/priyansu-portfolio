import { motion } from "framer-motion";
import {
  Github,
  ArrowUpRight,
  HardDrive,
  Share2,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import IconContainer from "./ui/IconContainer";
import SectionHeader from "./ui/SectionHeader";

type GithubStats = { public_repos?: number; followers?: number };

const fetchGithubStats = async (username: string): Promise<GithubStats> => {
  const response = await fetch(`https://api.github.com/users/${username}`);
  if (!response.ok) throw new Error(`GitHub stats failed: status=${response.status}`);
  return response.json() as Promise<GithubStats>;
};

const Skills = () => {
  const { data: portfolioData } = usePortfolio();
  const githubUsername = "priyansupattanaik";
  const { data: stats, isLoading } = useQuery({
    queryKey: ["githubStats", githubUsername],
    queryFn: () => fetchGithubStats(githubUsername),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  if (!portfolioData) return null;

  return (
    <section id="skills" className="section-pad relative z-10">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <SectionHeader title={portfolioData.personalInfo.sectionTitles.skills} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {portfolioData.skills.map((category) => (
            <motion.div
              key={category.name}
              variants={techItem}
              className="glass-card-interactive p-5 sm:p-8 group"
            >
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-border">
                <IconContainer className="p-2.5">
                  {category.icon}
                </IconContainer>
                <h3 className="font-mono text-lg font-bold uppercase tracking-wider text-foreground/80">
                  {category.name}
                </h3>
              </div>
              <div className="grid grid-cols-4 gap-3 sm:gap-4">
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex flex-col items-center gap-2 group/skill"
                    title={skill.name}
                  >
                    <div className="w-10 h-10 rounded-lg glass-badge flex items-center justify-center p-2 transition-all duration-glass ease-glass group-hover/skill:bg-primary/10 group-hover/skill:border-primary/30 group-hover/skill:scale-105">
                      <img
                        src={skill.image}
                        alt={skill.name}
                        className="w-full h-full object-contain opacity-70 group-hover/skill:opacity-100 transition-opacity"
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          img.style.display = "none";
                          const fallback = img.parentElement?.querySelector("[data-fallback]");
                          if (fallback) (fallback as HTMLElement).style.display = "flex";
                        }}
                      />
                      <span
                        data-fallback
                        style={{ display: "none" }}
                        className="items-center justify-center text-[10px] font-bold text-muted-foreground"
                        aria-hidden="true"
                      >
                        {skill.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight line-clamp-2">
                      {skill.name}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Github Card (Unchanged) */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 lg:col-span-1 glass-card-interactive p-5 sm:p-8 flex flex-col justify-between min-h-[220px] sm:min-h-[250px] relative overflow-hidden border-primary/20"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Github size={100} className="text-foreground" />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-primary" strokeWidth={1.5} />
                <span className="text-sm font-medium tracking-wide text-primary">
                  GitHub Profile
                </span>
              </div>
              <a
                href={`https://github.com/${githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ArrowUpRight className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" strokeWidth={1.5} />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="p-4 rounded-lg glass-badge">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <HardDrive size={14} strokeWidth={1.5} />
                  <span className="text-[10px] font-medium uppercase tracking-widest">
                    Projects
                  </span>
                </div>
                <span className="text-3xl font-display font-bold text-foreground">
                  {isLoading ? "..." : stats?.public_repos || "-"}
                </span>
              </div>
              <div className="p-4 rounded-lg glass-badge">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <Share2 size={14} strokeWidth={1.5} />
                  <span className="text-[10px] font-medium uppercase tracking-widest">
                    Followers
                  </span>
                </div>
                <span className="text-3xl font-display font-bold text-foreground">
                  {isLoading ? "..." : stats?.followers || "-"}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Skills;
