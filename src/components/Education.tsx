import { motion } from "framer-motion";
import { Clock, Navigation, GraduationCap } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import SectionHeader from "./ui/SectionHeader";
import IconContainer from "./ui/IconContainer";
import Tilt3DCard from "./ui/Tilt3DCard";

const Education = () => {
  const { data } = usePortfolio();
  if (!data?.education?.length) return null;

  const sectionTitle = data.personalInfo.sectionTitles?.education || "EDUCATION";

  return (
    <section id="education" className="section-pad">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <SectionHeader title={sectionTitle} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {data.education.map((educationItem) => (
            <motion.div
              key={educationItem.id}
              variants={techItem}
              className="h-full"
            >
              <Tilt3DCard maxTilt={5} scale={1.01} className="h-full">
                <div className="group relative glass-card-interactive p-5 sm:p-8 flex flex-col justify-between h-full depth-bevel [transform-style:preserve-3d]">
                  {/* 3D top specular shine line */}
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />

                  <div
                    style={{ transform: "translateZ(20px)" }}
                    className="flex items-start gap-4 mb-6"
                  >
                    <IconContainer className="p-2.5 shrink-0 shadow-sm">
                      <GraduationCap size={20} strokeWidth={1.5} />
                    </IconContainer>
                    <div>
                      <h3 className="text-lg font-display font-semibold text-foreground group-hover:text-primary transition-colors">
                        {educationItem.degree}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">{educationItem.school}</p>
                    </div>
                  </div>
                  <div
                    style={{ transform: "translateZ(24px)" }}
                    className="pt-4 border-t border-border flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-wider"
                  >
                    <span className="flex items-center gap-1.5 glass-badge px-2 py-1 rounded-full font-medium shadow-sm">
                      <Clock size={10} strokeWidth={1.5} /> {educationItem.duration}
                    </span>
                    <span className="flex items-center gap-1.5 px-2 py-1">
                      <Navigation size={10} strokeWidth={1.5} /> {educationItem.location}
                    </span>
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Education;
