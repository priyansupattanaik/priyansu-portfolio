import { motion } from "framer-motion";
import { techItem } from "../../utils/tech-animations";

interface SectionHeaderProps {
  title: string;
  index?: string;
}

const SECTION_NUMBERS: Record<string, string> = {
  "ABOUT ME": "01",
  "ABOUT": "01",
  "SKILLS": "02",
  "PROJECTS": "03",
  "EXPERIENCE": "04",
  "EDUCATION": "05",
  "CERTIFICATIONS": "06",
};

const SectionHeader = ({ title, index }: SectionHeaderProps) => {
  const sectionNumber =
    index ?? SECTION_NUMBERS[title.trim().toUpperCase()] ?? "01";

  return (
    <motion.div variants={techItem} className="mb-12 flex items-end justify-between gap-6 sm:mb-16">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-2.5 py-0.5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary">
            {sectionNumber} / Selected
          </p>
        </div>
        <h2 className="text-3xl font-display font-medium uppercase leading-none tracking-[-0.03em] text-foreground sm:text-4xl md:text-5xl">
          {title}
        </h2>
      </div>
      <div className="hidden h-px flex-1 bg-gradient-to-r from-primary/50 via-border to-transparent sm:block shadow-[0_1px_4px_rgba(59,130,246,0.1)]" />
    </motion.div>
  );
};

export default SectionHeader;
