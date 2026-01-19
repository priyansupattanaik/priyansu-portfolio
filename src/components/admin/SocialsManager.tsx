import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Loader2, Save, Trash2, Link as LinkIcon } from "lucide-react";

const SocialsManager = () => {
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    platform: "",
    url: "",
    icon_name: "Link",
  });

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    const { data } = await supabase.from("social_links").select("*");
    setLinks(data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from("social_links").insert(formData);
    if (error) toast.error("Failed");
    else {
      toast.success("Link added");
      setFormData({ platform: "", url: "", icon_name: "Link" });
      fetchLinks();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("social_links").delete().eq("id", id);
    fetchLinks();
    toast.success("Deleted");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h2 className="text-2xl font-mono font-bold text-blue-500">
        {">"} NET_LINKS
      </h2>

      <div className="bg-black/20 border border-white/10 p-6 rounded-sm">
        <form onSubmit={handleSave} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Platform
            </label>
            <input
              required
              value={formData.platform}
              onChange={(e) =>
                setFormData({ ...formData, platform: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="LinkedIn"
            />
          </div>
          <div className="flex-[2]">
            <label className="text-xs font-mono text-muted-foreground uppercase">
              URL
            </label>
            <input
              required
              value={formData.url}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="https://..."
            />
          </div>
          <div className="w-32">
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Icon Name
            </label>
            <input
              required
              value={formData.icon_name}
              onChange={(e) =>
                setFormData({ ...formData, icon_name: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="Linkedin"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-mono p-2 rounded-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
          </button>
        </form>
        <p className="text-[10px] text-muted-foreground font-mono mt-2">
          * Use Lucide React icon names (e.g. Github, Twitter, Mail, Linkedin).
          Case sensitive.
        </p>
      </div>

      <div className="space-y-2">
        {links.map((link) => (
          <div
            key={link.id}
            className="flex items-center justify-between bg-black/20 border border-white/5 p-4 rounded-sm"
          >
            <div className="flex items-center gap-4">
              <div className="p-2 bg-white/5 rounded-sm text-white/60">
                <LinkIcon size={16} />
              </div>
              <div>
                <h4 className="text-white font-bold font-mono text-sm">
                  {link.platform}
                </h4>
                <p className="text-xs text-muted-foreground font-mono truncate max-w-md">
                  {link.url}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(link.id)}
              className="text-red-400 hover:bg-red-500/10 p-2 rounded-sm transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SocialsManager;
