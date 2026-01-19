import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import * as Lucide from "lucide-react";
import React from "react";

// Types matching your frontend expectations
export interface Project {
  id: string;
  name: string;
  description: string;
  image: string;
  liveUrl?: string;
  codeUrl?: string;
  technologies: string[];
  category: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  duration: string;
  description: string[];
  logo?: string;
  website?: string;
}

export interface Skill {
  name: string;
  image: string;
}

export interface SkillCategory {
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  verificationUrl: string;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  icon: React.ReactNode;
}

export interface PersonalInfo {
  name: string;
  title: string;
  description: string;
  resumeUrl: string;
  profileImage: string;
}

// Helper to dynamically load icons
const getIcon = (iconName: string, className = "w-6 h-6") => {
  const IconComponent = (Lucide as any)[iconName];
  return IconComponent ? (
    <IconComponent className={className} />
  ) : (
    <Lucide.Code className={className} />
  );
};

export const usePortfolio = () => {
  return useQuery({
    queryKey: ["portfolio"],
    queryFn: async () => {
      // Fetch all tables in parallel for maximum speed
      const [profile, exp, proj, cats, certs, socials] = await Promise.all([
        supabase.from("profile").select("*").single(),
        supabase.from("experience").select("*").order("display_order"),
        supabase.from("projects").select("*").order("display_order"),
        supabase
          .from("skill_categories")
          .select("*, skills(*)")
          .order("display_order"),
        supabase
          .from("certifications")
          .select("*")
          .order("date", { ascending: false }),
        supabase.from("social_links").select("*"),
      ]);

      if (profile.error) throw profile.error;
      if (exp.error) throw exp.error;
      if (proj.error) throw proj.error;
      if (cats.error) throw cats.error;
      if (certs.error) throw certs.error;
      if (socials.error) throw socials.error;

      // Transform DB data to match Frontend interfaces
      return {
        personalInfo: {
          name: profile.data.full_name,
          title: profile.data.title,
          description: profile.data.description,
          resumeUrl: profile.data.resume_url,
          profileImage: profile.data.avatar_url,
        } as PersonalInfo,

        experience: exp.data.map((e) => ({
          id: e.id,
          title: e.title,
          company: e.company,
          location: e.location,
          duration: e.duration,
          description: e.description || [],
          logo: e.logo_url,
          website: e.website_url,
        })) as Experience[],

        projects: proj.data.map((p) => ({
          id: p.id,
          name: p.title,
          description: p.description,
          image: p.image_url,
          liveUrl: p.live_url,
          codeUrl: p.code_url,
          technologies: p.technologies || [],
          category: p.category,
        })) as Project[],

        skills: cats.data.map((cat) => ({
          name: cat.name,
          icon: getIcon(cat.icon_name || "Code"),
          skills: (cat.skills || []).map((s: any) => ({
            name: s.name,
            image: s.image_url,
          })),
        })) as SkillCategory[],

        certifications: certs.data.map((c) => ({
          id: c.id,
          title: c.title,
          issuer: c.issuer,
          date: c.date,
          verificationUrl: c.verification_url,
        })) as Certification[],

        socialLinks: socials.data.map((s) => ({
          id: s.id,
          name: s.platform,
          url: s.url,
          icon: getIcon(s.icon_name || "Link", "w-5 h-5"),
        })) as SocialLink[],
      };
    },
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
  });
};
