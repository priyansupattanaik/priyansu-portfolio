import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile } from "../../lib/storage";
import { toast } from "sonner";
import { Loader2, Plus, Save, Trash2, Upload, X } from "lucide-react";

const ProjectsManager = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Initial Form State
  const initialForm = {
    title: "",
    category: "Web App",
    description: "",
    image_url: "",
    live_url: "",
    code_url: "",
    technologies: "", // We handle this as a string in the UI
    is_featured: true,
    display_order: 0,
  };

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) toast.error("Error fetching projects");
    else setProjects(data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Convert comma-separated string to array
      const techArray = formData.technologies
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const payload = { ...formData, technologies: techArray };

      if (editingId) {
        // Update
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
        toast.success("Project updated");
      } else {
        // Create
        const { error } = await supabase.from("projects").insert(payload);
        if (error) throw error;
        toast.success("Project created");
      }

      setFormData(initialForm);
      setEditingId(null);
      fetchProjects();
    } catch (error: any) {
      toast.error(error.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) toast.error("Delete failed");
    else {
      toast.success("Project deleted");
      fetchProjects();
    }
  };

  const handleEdit = (project: any) => {
    setEditingId(project.id);
    setFormData({
      ...project,
      technologies: project.technologies ? project.technologies.join(", ") : "",
    });
    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setUploading(true);
    try {
      const url = await uploadFile(e.target.files[0], "portfolio", "projects");
      setFormData({ ...formData, image_url: url });
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl md:text-2xl font-mono font-bold text-blue-500">
          {">"} MANAGE_DEPLOYMENTS
        </h2>
        {editingId && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData(initialForm);
            }}
            className="text-xs font-mono text-red-400 flex items-center gap-1 hover:text-red-300 self-start md:self-auto"
          >
            <X size={14} /> CANCEL_EDIT
          </button>
        )}
      </div>

      {/* Editor Form */}
      <div className="bg-black/20 border border-white/10 p-4 md:p-6 rounded-sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Inputs remain same, they stack automatically on mobile due to grid-cols-1 */}
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Project Name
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
            {/* ... other inputs ... */}
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Category
              </label>
              <input
                required
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
                placeholder="e.g. Web App, Mobile, AI"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
            />
          </div>

          {/* ... Tech stack and Display Order ... */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Tech Stack
              </label>
              <input
                value={formData.technologies}
                onChange={(e) =>
                  setFormData({ ...formData, technologies: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Display Order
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Live URL
              </label>
              <input
                value={formData.live_url}
                onChange={(e) =>
                  setFormData({ ...formData, live_url: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Code URL
              </label>
              <input
                value={formData.code_url}
                onChange={(e) =>
                  setFormData({ ...formData, code_url: e.target.value })
                }
                className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase block mb-2">
              Project Cover Image
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {formData.image_url && (
                <img
                  src={formData.image_url}
                  alt="Preview"
                  className="h-20 w-full sm:w-32 object-cover rounded-sm border border-white/20"
                />
              )}
              <label className="cursor-pointer bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-4 py-2 rounded-sm font-mono text-xs flex items-center justify-center gap-2 transition-colors border border-blue-500/20 w-full sm:w-auto">
                <Upload size={14} />
                {uploading ? "UPLOADING..." : "UPLOAD_COVER"}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || uploading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-mono py-2 rounded-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
            )}
            {editingId ? "UPDATE_PROJECT" : "DEPLOY_PROJECT"}
          </button>
        </form>
      </div>

      {/* Projects List - Stacks on mobile */}
      <div className="space-y-4">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-black/20 border border-white/5 p-4 rounded-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-white/20 transition-colors group"
          >
            <div className="w-full sm:w-16 h-32 sm:h-12 bg-black/50 rounded-sm overflow-hidden border border-white/10 shrink-0">
              {project.image_url && (
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0 w-full">
              <h3 className="text-white font-mono font-bold truncate">
                {project.title}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {project.category}
              </p>
            </div>
            {/* Always visible on mobile, opacity hover only on desktop */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(project)}
                className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-sm transition-colors"
                title="Edit"
              >
                <Save size={16} />
              </button>
              <button
                onClick={() => handleDelete(project.id)}
                className="p-2 hover:bg-red-500/10 text-red-400 rounded-sm transition-colors"
                title="Delete"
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

export default ProjectsManager;
