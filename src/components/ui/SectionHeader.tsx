import { motion } from "framer-motion";
import { techItem } from "../../utils/tech-animations";

interface SectionHeaderProps {
  title: string;
}

const SectionHeader = ({ title }: SectionHeaderProps) => {
  return (
    <motion.div variants={techItem} className="mb-12 flex items-end justify-between gap-6 sm:mb-16">
      <div>
        <p className="mb-3 text-[10px] font-mono uppercase tracking-[0.25em] text-primary">
          0{title === "PROJECTS" ? "1" : title === "EXPERIENCE" ? "2" : title === "SKILLS" ? "3" : "4"} / Selected
        </p>
        <h2 className="text-3xl font-display font-medium uppercase leading-none tracking-[-0.03em] text-foreground sm:text-4xl md:text-5xl">
          {title}
        </h2>
      </div>
      <div className="hidden h-px flex-1 bg-gradient-to-r from-primary/50 via-border to-transparent sm:block" />
    </motion.div>
  );
};

export default SectionHeader;
