import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Loader2, Save, Trash2, X } from "lucide-react";

const ExperienceManager = () => {
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const initialForm = {
    title: "",
    company: "",
    location: "",
    duration: "",
    description: "", // We handle as string with newlines
    website_url: "",
    display_order: 0,
  };

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    const { data, error } = await supabase
      .from("experience")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) toast.error("Error fetching experience");
    else setExperiences(data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Split by newline to create array
      const descArray = formData.description
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      const payload = { ...formData, description: descArray };

      if (editingId) {
        const { error } = await supabase
          .from("experience")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
        toast.success("Log updated");
      } else {
        const { error } = await supabase.from("experience").insert(payload);
        if (error) throw error;
        toast.success("Log added");
      }

      setFormData(initialForm);
      setEditingId(null);
      fetchExperiences();
    } catch (error: any) {
      toast.error("Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Confirm deletion?")) return;
    const { error } = await supabase.from("experience").delete().eq("id", id);
    if (!error) {
      toast.success("Log deleted");
      fetchExperiences();
    }
  };

  const handleEdit = (exp: any) => {
    setEditingId(exp.id);
    setFormData({
      ...exp,
      description: exp.description ? exp.description.join("\n") : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-mono font-bold text-blue-500">
          {">"} EXPERIENCE_LOGS
        </h2>
        {editingId && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData(initialForm);
            }}
            className="text-xs font-mono text-red-400 flex items-center gap-1 hover:text-red-300"
          >
            <X size={14} /> CANCEL_EDIT
          </button>
        )}
      </div>

      {/* Editor Form */}
      <div className="bg-black/20 border border-white/10 p-6 rounded-sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Role Title
              </label>
              <input
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Company
              </label>
              <input
                required
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Duration
              </label>
              <input
                required
                value={formData.duration}
                onChange={(e) =>
                  setFormData({ ...formData, duration: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
                placeholder="Jan 2024 - Present"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Location
              </label>
              <input
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Order (Sort)
              </label>
              <input
                type="number"
                value={formData.display_order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    display_order: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Bullet Points (One per line)
            </label>
            <textarea
              required
              rows={5}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="- Developed frontend UI&#10;- Optimized API calls&#10;- Mentored junior devs"
            />
          </div>

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Company Website (Optional)
            </label>
            <input
              value={formData.website_url}
              onChange={(e) =>
                setFormData({ ...formData, website_url: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-mono py-2 rounded-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
            )}
            {editingId ? "UPDATE_LOG" : "COMMIT_LOG"}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="space-y-4">
        {experiences.map((exp) => (
          <div
            key={exp.id}
            className="bg-black/20 border border-white/5 p-4 rounded-sm flex items-center justify-between hover:border-white/20 transition-colors group"
          >
            <div>
              <h3 className="text-white font-mono font-bold">{exp.title}</h3>
              <p className="text-xs text-muted-foreground font-mono">
                {exp.company} | {exp.duration}
              </p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(exp)}
                className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-sm transition-colors"
              >
                <Save size={16} />
              </button>
              <button
                onClick={() => handleDelete(exp.id)}
                className="p-2 hover:bg-red-500/10 text-red-400 rounded-sm transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExperienceManager;
