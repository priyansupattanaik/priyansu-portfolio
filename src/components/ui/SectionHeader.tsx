import { motion } from "framer-motion";
import { techItem } from "../../utils/tech-animations";

interface SectionHeaderProps {
  title: string;
}

const SectionHeader = ({ title }: SectionHeaderProps) => {
  return (
    <motion.div variants={techItem} className="mb-10 sm:mb-14">
      <p className="text-[11px] sm:text-xs font-mono text-primary tracking-[0.25em] uppercase mb-2 sm:mb-3">
        {">"} Section
      </p>
      <div className="flex items-end gap-4">
        <h2 className="text-[1.65rem] sm:text-3xl md:text-4xl font-display font-medium uppercase text-foreground leading-tight">
          {title}
        </h2>
        <div className="hidden sm:block flex-1 h-px mb-2 bg-gradient-to-r from-primary/50 via-primary/20 to-transparent" />
      </div>
    </motion.div>
  );
};

export default SectionHeader;