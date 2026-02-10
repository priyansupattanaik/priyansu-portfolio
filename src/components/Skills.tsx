import { motion } from "framer-motion";
import {
  Github,
  ExternalLink,
  HardDrive,
  Share2,
  Code,
  Server,
  Database,
  Cloud,
  Terminal,
  Cpu,
  Globe,
  Layout,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";

const fetchGithubStats = async (username: string) => {
  const response = await fetch(`https://api.github.com/users/${username}`);
  if (!response.ok) throw new Error("Failed to fetch github stats");
  return response.json();
};

const getIconComponent = (iconName: any) => {
  if (typeof iconName !== "string") return iconName;
  const name = iconName.toLowerCase();
  if (name.includes("code")) return <Code size={24} />;
  if (name.includes("server")) return <Server size={24} />;
  if (name.includes("data")) return <Database size={24} />;
  if (name.includes("cloud")) return <Cloud size={24} />;
  if (name.includes("terminal")) return <Terminal size={24} />;
  if (name.includes("cpu")) return <Cpu size={24} />;
  if (name.includes("web")) return <Globe size={24} />;
  if (name.includes("layout")) return <Layout size={24} />;
  return <Code size={24} />;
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
          <div className="h-px bg-primary/30 flex-1" />
          <h2 className="text-3xl md:text-5xl font-bold font-mono tracking-tighter text-primary/80">
            {">"} {portfolioData.personalInfo.sectionTitles.skills}
          </h2>
          <div className="h-px bg-primary/30 flex-1" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolioData.skills.map((category) => (
            <motion.div
              key={category.name}
              variants={techItem}
              className="rounded-md border border-border bg-card/80 backdrop-blur-sm p-6 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                <div className="text-primary group-hover:text-primary/80 transition-colors">
                  {getIconComponent(category.icon)}
                </div>
                <h3 className="font-mono text-lg font-bold uppercase tracking-wider text-foreground/80">
                  {category.name}
                </h3>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex flex-col items-center gap-2 group/skill"
                  >
                    <div className="w-10 h-10 rounded-sm bg-secondary border border-border flex items-center justify-center p-2 transition-all duration-200 group-hover/skill:bg-primary/10 group-hover/skill:border-primary/30 group-hover/skill:scale-110">
                      <img
                        src={skill.image}
                        alt={skill.name}
                        className="w-full h-full object-contain opacity-70 group-hover/skill:opacity-100 transition-opacity"
                        loading="lazy"
                        // Fallback to placeholder if image link is broken
                        onError={(e) =>
                          (e.currentTarget.src = "/placeholder.svg")
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Github Card (Unchanged) */}
          <motion.div
            variants={techItem}
            className="md:col-span-2 lg:col-span-1 rounded-md border border-primary/20 bg-card/80 backdrop-blur-sm p-6 flex flex-col justify-between min-h-[250px] relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Github size={100} className="text-foreground" />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-primary" />
                <span className="font-mono text-sm text-primary">
                  git_status
                </span>
              </div>
              <a
                href={`https://github.com/${githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="p-4 rounded-sm bg-secondary/50 border border-border">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <HardDrive size={14} />
                  <span className="text-[10px] font-mono uppercase">
                    Repositories
                  </span>
                </div>
                <span className="text-3xl font-mono font-bold text-foreground">
                  {isLoading ? "..." : stats?.public_repos || "-"}
                </span>
              </div>
              <div className="p-4 rounded-sm bg-secondary/50 border border-border">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <Share2 size={14} />
                  <span className="text-[10px] font-mono uppercase">
                    Network
                  </span>
                </div>
                <span className="text-3xl font-mono font-bold text-foreground">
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
