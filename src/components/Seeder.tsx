import { useState } from "react";
import { supabase } from "../lib/supabase";
import data from "../data/data";
import { Button } from "./ui/button";

const Seeder = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string[]>([]);

  const addStatus = (msg: string) => setStatus((prev) => [...prev, msg]);

  const handleSeed = async () => {
    setLoading(true);
    setStatus([]);

    try {
      // 1. Upload Profile
      addStatus("Uploading Profile...");
      const { error: profileError } = await supabase.from("profile").insert({
        full_name: data.personalInfo.name,
        title: data.personalInfo.title,
        description: data.personalInfo.description,
        resume_url: data.personalInfo.resumeUrl,
        avatar_url: data.personalInfo.profileImage,
      });
      if (profileError) throw profileError;

      // 2. Upload Experience
      addStatus("Uploading Experience...");
      const experienceData = data.experience.map((exp, index) => ({
        title: exp.title,
        company: exp.company,
        location: exp.location,
        duration: exp.duration,
        description: exp.description, // Array of strings handled automatically by Postgres
        logo_url: exp.logo,
        website_url: exp.website,
        display_order: index,
      }));
      const { error: expError } = await supabase
        .from("experience")
        .insert(experienceData);
      if (expError) throw expError;

      // 3. Upload Projects
      addStatus("Uploading Projects...");
      const projectData = data.projects.map((proj, index) => ({
        title: proj.name,
        category: proj.category,
        description: proj.description,
        image_url: proj.image,
        live_url: proj.liveUrl,
        code_url: proj.codeUrl,
        technologies: proj.technologies,
        display_order: index,
        is_featured: true,
      }));
      const { error: projError } = await supabase
        .from("projects")
        .insert(projectData);
      if (projError) throw projError;

      // 4. Upload Skills & Categories
      addStatus("Uploading Skills...");
      for (const [index, cat] of data.skills.entries()) {
        // Map icon component to string name manually based on your data
        let iconName = "Code"; // Default
        if (cat.name === "Web Development") iconName = "Monitor";
        if (cat.name === "Database") iconName = "Database";
        if (cat.name === "Video Editing") iconName = "Video";
        if (cat.name === "Graphics Design") iconName = "Paintbrush";

        const { data: catData, error: catError } = await supabase
          .from("skill_categories")
          .insert({ name: cat.name, icon_name: iconName, display_order: index })
          .select()
          .single();

        if (catError) throw catError;

        if (catData) {
          const skillsData = cat.skills.map((skill) => ({
            category_id: catData.id,
            name: skill.name,
            image_url: skill.image,
          }));
          const { error: skillError } = await supabase
            .from("skills")
            .insert(skillsData);
          if (skillError) throw skillError;
        }
      }

      // 5. Upload Certifications
      addStatus("Uploading Certifications...");
      const certData = data.certifications.map((cert) => ({
        title: cert.title,
        issuer: cert.issuer,
        date: cert.date,
        verification_url: cert.verificationUrl,
      }));
      const { error: certError } = await supabase
        .from("certifications")
        .insert(certData);
      if (certError) throw certError;

      // 6. Upload Social Links
      addStatus("Uploading Social Links...");
      const socialData = data.socialLinks.map((link) => {
        let iconName = "Link";
        if (link.name === "LinkedIn") iconName = "Linkedin";
        if (link.name === "Email") iconName = "Mail";

        return {
          platform: link.name,
          url: link.url,
          icon_name: iconName,
        };
      });
      const { error: socialError } = await supabase
        .from("social_links")
        .insert(socialData);
      if (socialError) throw socialError;

      addStatus("SUCCESS! Database populated.");
    } catch (error: any) {
      console.error(error);
      addStatus(`ERROR: ${error.message || "Something went wrong"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-white/10 p-8 rounded-lg max-w-md w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-4">Database Seeder</h2>
        <p className="text-gray-400 mb-6 text-sm">
          This will migrate your local data to Supabase. This should only be run
          once.
        </p>

        <div className="space-y-2 mb-6 font-mono text-xs text-green-400 bg-black/50 p-4 rounded h-32 overflow-y-auto">
          {status.length === 0
            ? "Ready to start..."
            : status.map((s, i) => (
                <div key={i}>
                  {">"} {s}
                </div>
              ))}
        </div>

        <div className="flex gap-4">
          <Button
            onClick={handleSeed}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Migrating..." : "Start Migration"}
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="w-full"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Seeder;
