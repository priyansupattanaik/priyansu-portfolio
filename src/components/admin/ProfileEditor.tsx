import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile } from "../../lib/storage";
import { toast } from "sonner";
import { Loader2, Save, Upload } from "lucide-react";

const ProfileEditor = () => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<any>({
    full_name: "",
    title: "",
    description: "",
    avatar_url: "",
    resume_url: "",
  });

  // Fetch initial data
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data, error } = await supabase.from("profile").select("*").single();
    if (error) toast.error("Failed to load profile");
    else if (data) setProfile(data);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase
      .from("profile")
      .update(profile)
      .eq("id", profile.id);

    if (error) toast.error("Update failed");
    else toast.success("Profile updated successfully");
    setLoading(false);
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "avatar_url" | "resume_url",
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setUploading(true);
    const file = e.target.files[0];
    const bucket = field === "avatar_url" ? "portfolio" : "portfolio"; // Use 'portfolio' bucket for both based on setup

    try {
      const publicUrl = await uploadFile(
        file,
        bucket,
        field === "avatar_url" ? "avatars" : "resumes",
      );
      setProfile({ ...profile, [field]: publicUrl });
      toast.success("File uploaded. Don't forget to Save.");
    } catch (error) {
      toast.error("Upload failed");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-mono font-bold text-blue-500 mb-8">
        {">"} EDIT_PROFILE_CONFIG
      </h2>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Images Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-black/20 border border-white/10 p-6 rounded-sm">
            <label className="block text-sm font-mono text-muted-foreground mb-4">
              PROFILE_AVATAR
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-sm overflow-hidden border border-white/20 bg-black">
                {profile.avatar_url && (
                  <img
                    src={profile.avatar_url}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <label className="cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-sm font-mono text-xs flex items-center gap-2 transition-colors">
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

          <div className="bg-black/20 border border-white/10 p-6 rounded-sm">
            <label className="block text-sm font-mono text-muted-foreground mb-4">
              RESUME_FILE (PDF)
            </label>
            <div className="flex items-center gap-4">
              <div className="flex-1 truncate text-xs font-mono text-white/50 bg-black/50 p-2 rounded-sm border border-white/5">
                {profile.resume_url || "No file uploaded"}
              </div>
              <label className="cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-sm font-mono text-xs flex items-center gap-2 transition-colors">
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

        {/* Text Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
              className="w-full bg-black/20 border border-white/10 p-3 rounded-sm text-white font-mono focus:border-blue-500/50 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
              Job Title / Tagline
            </label>
            <input
              type="text"
              value={profile.title}
              onChange={(e) =>
                setProfile({ ...profile, title: e.target.value })
              }
              className="w-full bg-black/20 border border-white/10 p-3 rounded-sm text-white font-mono focus:border-blue-500/50 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-muted-foreground uppercase mb-2">
              Bio Description
            </label>
            <textarea
              rows={6}
              value={profile.description}
              onChange={(e) =>
                setProfile({ ...profile, description: e.target.value })
              }
              className="w-full bg-black/20 border border-white/10 p-3 rounded-sm text-white font-mono focus:border-blue-500/50 outline-none transition-colors resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || uploading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-mono py-3 px-8 rounded-sm flex items-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <Save size={16} />
          )}
          SAVE_CHANGES
        </button>
      </form>
    </div>
  );
};

export default ProfileEditor;
