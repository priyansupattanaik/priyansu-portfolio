import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile, deleteFileFromUrl } from "../../lib/storage";
import { toast } from "sonner";
import { Loader2, Save, Upload, Type } from "lucide-react";

const ProfileEditor = () => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Initial state includes section_config
  const [profile, setProfile] = useState<any>({
    full_name: "",
    title: "",
    description: "",
    avatar_url: "",
    resume_url: "",
    section_config: {
      projects: "PROJECT_Repo",
      experience: "EXP_LOGS",
      skills: "SYS_MODULES",
      certifications: "CERT_KEYS",
      contact: "NET_LINKS",
    },
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data, error } = await supabase.from("profile").select("*").single();
    if (error) {
      toast.error("Failed to load profile");
    } else if (data) {
      // Ensure section_config has defaults if null
      const mergedConfig = {
        projects: "PROJECT_Repo",
        experience: "EXP_LOGS",
        skills: "SYS_MODULES",
        certifications: "CERT_KEYS",
        contact: "NET_LINKS",
        ...data.section_config,
      };
      setProfile({ ...data, section_config: mergedConfig });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase
      .from("profile")
      .update({
        full_name: profile.full_name,
        title: profile.title,
        description: profile.description,
        avatar_url: profile.avatar_url,
        resume_url: profile.resume_url,
        section_config: profile.section_config,
      })
      .eq("id", profile.id);

    if (error) toast.error("Update failed");
    else toast.success("Profile & Config updated");
    setLoading(false);
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "avatar_url" | "resume_url",
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setUploading(true);
    const file = e.target.files[0];
    const bucket = "portfolio";

    try {
      let publicUrl = "";

      if (field === "resume_url") {
        if (profile.resume_url) {
          await deleteFileFromUrl(bucket, profile.resume_url);
        }
        publicUrl = await uploadFile(
          file,
          bucket,
          "resumes",
          "Priyansu_Pattanaik_resume",
        );
      } else {
        publicUrl = await uploadFile(file, bucket, "avatars");
      }

      setProfile({ ...profile, [field]: publicUrl });
      toast.success(
        field === "resume_url" ? "Resume updated" : "Image uploaded",
      );
    } catch (error) {
      toast.error("Upload failed");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  // Helper to update nested section config
  const updateSectionTitle = (key: string, value: string) => {
    setProfile({
      ...profile,
      section_config: {
        ...profile.section_config,
        [key]: value,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h2 className="text-2xl font-mono font-bold text-primary">
        {">"} EDIT_PROFILE_CONFIG
      </h2>

      <form onSubmit={handleSave} className="space-y-8">
        {/* --- SECTION 1: Personal Details --- */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Avatar Upload */}
            <div className="bg-card border border-border p-6 rounded-sm">
              <label className="block text-sm font-mono text-muted-foreground mb-4">
                PROFILE_AVATAR
              </label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-sm overflow-hidden border border-border bg-muted">
                  {profile.avatar_url && (
                    <img
                      src={profile.avatar_url}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <label className="cursor-pointer bg-secondary hover:bg-secondary/80 border border-border text-foreground px-4 py-2 rounded-sm font-mono text-xs flex items-center gap-2 transition-colors">
                  <Upload size={14} /> UPLOAD_IMG
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, "avatar_url")}
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>

            {/* Resume Upload */}
            <div className="bg-card border border-border p-6 rounded-sm">
              <label className="block text-sm font-mono text-muted-foreground mb-4">
                RESUME_FILE (PDF)
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-1 truncate text-xs font-mono text-muted-foreground bg-muted p-2 rounded-sm border border-border">
                  {profile.resume_url
                    ? profile.resume_url.split("/").pop()
                    : "No file uploaded"}
                </div>
                <label className="cursor-pointer bg-secondary hover:bg-secondary/80 border border-border text-foreground px-4 py-2 rounded-sm font-mono text-xs flex items-center gap-2 transition-colors">
                  <Upload size={14} /> UPLOAD_PDF
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, "resume_url")}
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={profile.full_name || ""}
                onChange={(e) =>
                  setProfile({ ...profile, full_name: e.target.value })
                }
                className="w-full bg-background border border-border p-3 rounded-sm text-foreground font-mono focus:border-primary/50 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Job Title / Tagline
              </label>
              <input
                type="text"
                value={profile.title || ""}
                onChange={(e) =>
                  setProfile({ ...profile, title: e.target.value })
                }
                className="w-full bg-background border border-border p-3 rounded-sm text-foreground font-mono focus:border-primary/50 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Bio Description
              </label>
              <textarea
                rows={6}
                value={profile.description || ""}
                onChange={(e) =>
                  setProfile({ ...profile, description: e.target.value })
                }
                className="w-full bg-background border border-border p-3 rounded-sm text-foreground font-mono focus:border-primary/50 outline-none transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* --- SECTION 2: Dynamic Titles Configuration --- */}
        <div className="bg-card border border-border p-6 rounded-sm">
          <div className="flex items-center gap-2 mb-6 text-primary">
            <Type size={18} />
            <h3 className="font-mono font-bold">SECTION_HEADERS_CONFIG</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Projects Section Title
              </label>
              <input
                type="text"
                value={profile.section_config?.projects || ""}
                onChange={(e) => updateSectionTitle("projects", e.target.value)}
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Experience Section Title
              </label>
              <input
                type="text"
                value={profile.section_config?.experience || ""}
                onChange={(e) =>
                  updateSectionTitle("experience", e.target.value)
                }
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Skills Section Title
              </label>
              <input
                type="text"
                value={profile.section_config?.skills || ""}
                onChange={(e) => updateSectionTitle("skills", e.target.value)}
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Certifications Section Title
              </label>
              <input
                type="text"
                value={profile.section_config?.certifications || ""}
                onChange={(e) =>
                  updateSectionTitle("certifications", e.target.value)
                }
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
                Footer/Contact Section Title
              </label>
              <input
                type="text"
                value={profile.section_config?.contact || ""}
                onChange={(e) => updateSectionTitle("contact", e.target.value)}
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || uploading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-mono py-3 px-8 rounded-sm flex items-center gap-2 transition-all disabled:opacity-50 w-full md:w-auto justify-center"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <Save size={16} />
          )}
          SAVE_ALL_CHANGES
        </button>
      </form>
    </div>
  );
};

export default ProfileEditor;
