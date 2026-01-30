import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import defaultData from "../data/data";

const DEFAULT_SECTIONS = {
  projects: "PROJECT_Repo",
  experience: "EXP_LOGS",
  skills: "SYS_MODULES",
  certifications: "CERT_KEYS",
  contact: "NET_LINKS",
};

// --- OPTIMIZED DATA MAPPERS ---
// Define these outside the hook to prevent recreation on every render

const mapProject = (p: any) => ({
  id: p.id,
  name: p.title || p.name,
  category: p.category,
  description: p.description,
  image: p.image_url || p.image,
  technologies: p.technologies || [],
  liveUrl: p.live_url || p.liveUrl,
  codeUrl: p.code_url || p.codeUrl,
  isFeatured: p.is_featured,
});

const mapExperience = (e: any) => ({
  id: e.id,
  title: e.title,
  company: e.company,
  location: e.location,
  duration: e.duration,
  description: e.description || [],
  website: e.website_url || e.website,
});

const mapSkillCategory = (cat: any) => ({
  id: cat.id, // Ensure ID is preserved for keys
  name: cat.name,
  icon: cat.icon_name || cat.icon,
  skills: (cat.skills || []).map((s: any) => ({
    id: s.id,
    name: s.name,
    image: s.image_url || s.image || "/placeholder.svg",
  })),
});

const mapCertification = (c: any) => ({
  id: c.id,
  title: c.title,
  issuer: c.issuer,
  date: c.date,
  verificationUrl: c.verification_url || c.verificationUrl,
});

export const usePortfolio = () => {
  return useQuery({
    queryKey: ["portfolio"],
    queryFn: async () => {
      try {
        // 1. Fetch Profile
        const { data: profile, error: profileError } = await supabase
          .from("profile")
          .select("*")
          .single();

        if (profileError) {
          console.warn(
            "Profile fetch failed, using defaults:",
            profileError.message,
          );
          // If DB fails, we immediately return default data to prevent crash
          return defaultData;
        }

        // 2. Fetch Related Data in Parallel
        // This is much faster than awaiting them one by one
        const [
          { data: projects },
          { data: experience },
          { data: skills },
          { data: certs },
          { data: social },
        ] = await Promise.all([
          supabase
            .from("projects")
            .select("*")
            .order("display_order", { ascending: true }),
          supabase
            .from("experience")
            .select("*")
            .order("display_order", { ascending: true }),
          supabase
            .from("skill_categories")
            .select("*, skills(*)")
            .order("display_order", { ascending: true }),
          supabase
            .from("certifications")
            .select("*")
            .order("date", { ascending: false }),
          supabase.from("social_links").select("*"),
        ]);

        // 3. Construct Optimized Data Object
        return {
          personalInfo: {
            name: profile.full_name || defaultData.personalInfo.name,
            title: profile.title || defaultData.personalInfo.title,
            description:
              profile.description || defaultData.personalInfo.description,
            profileImage:
              profile.avatar_url || defaultData.personalInfo.profileImage,
            resumeUrl: profile.resume_url || defaultData.personalInfo.resumeUrl,
            sectionTitles: { ...DEFAULT_SECTIONS, ...profile.section_config },
          },
          projects:
            projects && projects.length > 0
              ? projects.map(mapProject)
              : defaultData.projects,
          experience:
            experience && experience.length > 0
              ? experience.map(mapExperience)
              : defaultData.experience,
          skills:
            skills && skills.length > 0
              ? skills.map(mapSkillCategory)
              : defaultData.skills,
          certifications:
            certs && certs.length > 0
              ? certs.map(mapCertification)
              : defaultData.certifications,
          socialLinks:
            social && social.length > 0 ? social : defaultData.socialLinks,
        };
      } catch (error) {
        console.error("Critical Data Fetch Error:", error);
        return defaultData;
      }
    },
    // Optimization: Keep data fresh for 5 minutes, but cache it for 30 minutes.
    // This means if a user switches tabs and comes back, they get instant data.
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 2,
  });
};
