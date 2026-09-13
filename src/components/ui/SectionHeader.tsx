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
    <motion.div variants={techItem} className="mb-14 sm:mb-20 flex items-end justify-between gap-6">
      <div>
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1">
          <span className="section-dot h-1.5 w-1.5 rounded-full bg-primary" />
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary">
            {sectionNumber} / Selected
          </p>
        </div>
        <h2 className="text-balance font-display text-3xl font-bold uppercase leading-none tracking-[-0.03em] text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
          {title}
        </h2>
      </div>
      <div className="section-rule hidden h-px flex-1 sm:block" />
    </motion.div>
  );
};

export default SectionHeader;

