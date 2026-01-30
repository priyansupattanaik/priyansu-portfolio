import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile, deleteFileFromUrl } from "../../lib/storage";
import { toast } from "sonner";
import { Loader2, Save, Trash2, Upload, X, GripVertical } from "lucide-react";
import { Reorder } from "framer-motion";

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
    technologies: "",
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
      const techArray = formData.technologies
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const payload = { ...formData, technologies: techArray };

      if (editingId) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
        toast.success("Project updated");
      } else {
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

  const handleDelete = async (id: string, imageUrl: string) => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;

    try {
      if (imageUrl) {
        await deleteFileFromUrl("portfolio", imageUrl);
      }
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;

      toast.success("Project deleted");
      fetchProjects();
    } catch (error: any) {
      toast.error("Delete failed");
    }
  };

  const handleEdit = (project: any) => {
    setEditingId(project.id);
    setFormData({
      ...project,
      technologies: project.technologies ? project.technologies.join(", ") : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setUploading(true);
    try {
      if (formData.image_url) {
        await deleteFileFromUrl("portfolio", formData.image_url);
      }

      const url = await uploadFile(e.target.files[0], "portfolio", "projects");
      setFormData({ ...formData, image_url: url });
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // Reorder Logic
  const handleReorder = (newOrder: any[]) => {
    setProjects(newOrder);
  };

  const handleDragEnd = async () => {
    // Update display_order in DB for all items
    const updates = projects.map((project, index) => ({
      id: project.id,
      display_order: index,
    }));

    try {
      // We process updates in parallel/sequence.
      // Note: A database function (RPC) would be more efficient for batch updates,
      // but loop updates work fine for small datasets (<50 items).
      for (const update of updates) {
        await supabase
          .from("projects")
          .update({ display_order: update.display_order })
          .eq("id", update.id);
      }
      toast.success("Order updated");
    } catch (error) {
      toast.error("Failed to save order");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl md:text-2xl font-mono font-bold text-primary">
          {">"} MANAGE_DEPLOYMENTS
        </h2>
        {editingId && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData(initialForm);
            }}
            className="text-xs font-mono text-destructive flex items-center gap-1 hover:text-destructive/80 self-start md:self-auto"
          >
            <X size={14} /> CANCEL_EDIT
          </button>
        )}
      </div>

      {/* Editor Form */}
      <div className="bg-card border border-border p-4 md:p-6 rounded-sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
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
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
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
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Tech Stack (Comma Separated)
              </label>
              <input
                value={formData.technologies}
                onChange={(e) =>
                  setFormData({ ...formData, technologies: e.target.value })
                }
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
                placeholder="React, TypeScript, Supabase"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Display Order (Auto-updated via Drag)
              </label>
              <input
                type="number"
                disabled
                value={formData.display_order}
                className="w-full bg-muted border border-border p-2 rounded-sm text-muted-foreground font-mono text-sm cursor-not-allowed"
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
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Source Code URL
              </label>
              <input
                value={formData.code_url}
                onChange={(e) =>
                  setFormData({ ...formData, code_url: e.target.value })
                }
                className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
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
                  className="h-20 w-full sm:w-32 object-cover rounded-sm border border-border"
                />
              )}
              <label className="cursor-pointer bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-sm font-mono text-xs flex items-center justify-center gap-2 transition-colors border border-primary/20 w-full sm:w-auto">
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
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-mono py-2 rounded-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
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

      {/* Projects List with Drag and Drop */}
      <Reorder.Group
        axis="y"
        values={projects}
        onReorder={handleReorder}
        className="space-y-4"
      >
        {projects.map((project) => (
          <Reorder.Item
            key={project.id}
            value={project}
            onDragEnd={handleDragEnd}
            className="bg-card border border-border p-4 rounded-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-primary/30 transition-colors group"
          >
            {/* Drag Handle */}
            <div className="hidden sm:flex items-center justify-center h-full cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground">
              <GripVertical size={20} />
            </div>

            <div className="w-full sm:w-16 h-32 sm:h-12 bg-muted rounded-sm overflow-hidden border border-border shrink-0">
              {project.image_url && (
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0 w-full">
              <h3 className="text-foreground font-mono font-bold truncate">
                {project.title}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {project.category}
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(project)}
                className="p-2 hover:bg-primary/10 text-primary rounded-sm transition-colors"
                title="Edit"
              >
                <Save size={16} />
              </button>
              <button
                onClick={() => handleDelete(project.id, project.image_url)}
                className="p-2 hover:bg-destructive/10 text-destructive rounded-sm transition-colors"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
};

export default ProjectsManager;
