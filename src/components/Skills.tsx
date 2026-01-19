import { motion } from "framer-motion";
import { Github, ExternalLink, HardDrive, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";

const fetchGithubStats = async (username: string) => {
  const response = await fetch(`https://api.github.com/users/${username}`);
  if (!response.ok) throw new Error("Failed to fetch github stats");
  return response.json();
};

const Skills = () => {
  const { data: portfolioData } = usePortfolio();
  const githubUsername = "priyansupattanaik";
  const { data: stats, isLoading } = useQuery({
    queryKey: ["githubStats", githubUsername],
    queryFn: () => fetchGithubStats(githubUsername),
    staleTime: 1000 * 60 * 60,
  });

  if (!portfolioData) return null;

  return (
    <section id="skills" className="py-24 px-4 max-w-7xl mx-auto relative z-10">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <motion.div
          variants={techItem}
          className="flex items-center gap-4 mb-16"
        >
          <div className="h-px bg-blue-500/30 flex-1" />
          <h2 className="text-3xl md:text-5xl font-bold font-mono tracking-tighter text-blue-500/80">
            {">"} SKILLS_MODULES
          </h2>
          <div className="h-px bg-blue-500/30 flex-1" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolioData.skills.map((category) => (
            <motion.div
              key={category.name}
              variants={techItem}
              className="rounded-md border border-white/10 bg-black/20 backdrop-blur-sm p-6 hover:border-blue-500/30 transition-all duration-300 group"
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                <div className="text-blue-400 group-hover:text-blue-300 transition-colors">
                  {category.icon}
                </div>
                <h3 className="font-mono text-lg font-bold uppercase tracking-wider text-foreground/80">
                  {category.name}
                </h3>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex flex-col items-center gap-2 group/skill"
                  >
                    <div className="w-10 h-10 rounded-sm bg-white/5 border border-white/10 flex items-center justify-center p-2 transition-all duration-200 group-hover/skill:bg-blue-500/10 group-hover/skill:border-blue-500/30 group-hover/skill:scale-110">
                      <img
                        src={skill.image}
                        alt={skill.name}
                        className="w-full h-full object-contain opacity-70 group-hover/skill:opacity-100 transition-opacity"
                        loading="lazy"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Technical GitHub Stats Card */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 lg:col-span-1 rounded-md border border-blue-500/20 bg-blue-950/10 backdrop-blur-sm p-6 flex flex-col justify-between min-h-[250px] relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Github size={100} />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-blue-400" />
                <span className="font-mono text-sm text-blue-400">
                  git_status
                </span>
              </div>
              <a
                href={`https://github.com/${githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-white transition-colors" />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="p-4 rounded-sm bg-black/20 border border-white/5">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <HardDrive size={14} />
                  <span className="text-[10px] font-mono uppercase">
                    Repositories
                  </span>
                </div>
                <span className="text-3xl font-mono font-bold text-white">
                  {isLoading ? "..." : stats?.public_repos || "-"}
                </span>
              </div>
              <div className="p-4 rounded-sm bg-black/20 border border-white/5">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <Share2 size={14} />
                  <span className="text-[10px] font-mono uppercase">
                    Network
                  </span>
                </div>
                <span className="text-3xl font-mono font-bold text-white">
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
