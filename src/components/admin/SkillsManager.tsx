import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile, deleteFileFromUrl } from "../../lib/storage";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Trash2,
  Upload,
  Cpu,
  X,
  GripVertical,
  Link as LinkIcon,
} from "lucide-react";
import { Reorder } from "framer-motion";

const SkillsManager = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Category State
  const [newCategory, setNewCategory] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Code");

  // Skill State
  const [activeCatId, setActiveCatId] = useState<string | null>(null);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillImage, setNewSkillImage] = useState("");

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    const { data, error } = await supabase
      .from("skill_categories")
      .select("*, skills(*)")
      .order("display_order", { ascending: true });

    if (error) toast.error("Failed to load skills");
    else setCategories(data || []);
  };

  // --- Category Actions ---
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory) return;
    setLoading(true);

    const { error } = await supabase.from("skill_categories").insert({
      name: newCategory,
      icon_name: newCatIcon,
      display_order: categories.length,
    });

    if (error) toast.error("Failed to add category");
    else {
      toast.success("Category added");
      setNewCategory("");
      fetchSkills();
    }
    setLoading(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Delete this entire category?")) return;
    const { error } = await supabase
      .from("skill_categories")
      .delete()
      .eq("id", id);
    if (!error) {
      toast.success("Category deleted");
      fetchSkills();
    }
  };

  const handleReorderCategories = (newOrder: any[]) => {
    setCategories(newOrder);
  };

  const handleDragEnd = async () => {
    const updates = categories.map((cat, index) => ({
      id: cat.id,
      display_order: index,
    }));
    try {
      for (const update of updates) {
        await supabase
          .from("skill_categories")
          .update({ display_order: update.display_order })
          .eq("id", update.id);
      }
      toast.success("Order updated");
    } catch {
      toast.error("Failed to save order");
    }
  };

  // --- Skill Actions ---
  const handleAddSkill = async (categoryId: string) => {
    if (!newSkillName) {
      toast.error("Skill name required");
      return;
    }

    // AUTO-FIX: If user forgets https://, add it
    let finalImage = newSkillImage || "/placeholder.svg";
    if (
      finalImage !== "/placeholder.svg" &&
      !finalImage.startsWith("http") &&
      !finalImage.startsWith("/")
    ) {
      finalImage = "https://" + finalImage;
    }

    const { error } = await supabase.from("skills").insert({
      category_id: categoryId,
      name: newSkillName,
      image_url: finalImage,
    });

    if (error) {
      console.error(error);
      toast.error("Failed to add skill");
    } else {
      toast.success("Skill added");
      setNewSkillName("");
      setNewSkillImage("");
      setActiveCatId(null);
      fetchSkills();
    }
  };

  const handleDeleteSkill = async (id: string, imageUrl: string) => {
    try {
      // Only delete if it's a supabase file
      if (imageUrl && imageUrl.includes("supabase")) {
        await deleteFileFromUrl("portfolio", imageUrl);
      }
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (!error) {
        toast.success("Skill deleted");
        fetchSkills();
      }
    } catch (e) {
      toast.error("Delete failed");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    try {
      if (newSkillImage && newSkillImage.includes("supabase")) {
        await deleteFileFromUrl("portfolio", newSkillImage);
      }
      const url = await uploadFile(e.target.files[0], "portfolio", "skills");
      setNewSkillImage(url);
      toast.success("Icon uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h2 className="text-2xl font-mono font-bold text-primary">
        {">"} SYS_MODULES (SKILLS)
      </h2>

      {/* 1. Add Category */}
      <div className="bg-card border border-border p-6 rounded-sm">
        <h3 className="text-foreground font-mono font-bold mb-4 flex items-center gap-2">
          <Cpu size={16} /> INITIALIZE_NEW_CATEGORY
        </h3>
        <form onSubmit={handleAddCategory} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Category Name
            </label>
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              placeholder="e.g. Backend Engineering"
            />
          </div>
          <div className="w-48">
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Lucide Icon Name
            </label>
            <input
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value)}
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              placeholder="e.g. Server"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-mono py-2 px-4 rounded-sm flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Plus size={16} />
            )}
            ADD
          </button>
        </form>
      </div>

      {/* 2. List */}
      <Reorder.Group
        axis="y"
        values={categories}
        onReorder={handleReorderCategories}
        className="space-y-6"
      >
        {categories.map((cat) => (
          <Reorder.Item
            key={cat.id}
            value={cat}
            onDragEnd={handleDragEnd}
            className="bg-card border border-border rounded-sm p-4 flex flex-col gap-4 group"
          >
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground">
                  <GripVertical size={20} />
                </div>
                <div>
                  <h3 className="text-foreground font-mono font-bold">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-muted-foreground font-mono">
                    Icon: {cat.icon_name}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDeleteCategory(cat.id)}
                className="text-destructive hover:bg-destructive/10 p-2 rounded-sm transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {cat.skills &&
                cat.skills.map((skill: any) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between bg-muted p-2 rounded-sm border border-border group/skill relative"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <img
                        src={skill.image_url || "/placeholder.svg"}
                        className="w-5 h-5 object-contain flex-shrink-0"
                        alt=""
                        onError={(e) =>
                          (e.currentTarget.src = "/placeholder.svg")
                        }
                      />
                      <span className="text-sm text-foreground font-mono truncate">
                        {skill.name}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        handleDeleteSkill(skill.id, skill.image_url)
                      }
                      className="opacity-0 group-hover/skill:opacity-100 text-destructive hover:text-destructive/80 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
            </div>

            {activeCatId === cat.id ? (
              <div className="bg-primary/5 p-4 rounded-sm border border-primary/20 animate-in fade-in zoom-in-95 duration-200">
                <div className="space-y-3">
                  <input
                    autoFocus
                    className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-xs outline-none focus:border-primary/50"
                    placeholder="Skill Name (e.g. Redis)"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                  />

                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <input
                        className="flex-1 bg-background border border-border p-2 rounded-sm text-foreground font-mono text-xs outline-none focus:border-primary/50"
                        placeholder="Image URL or Paste Link here..."
                        value={newSkillImage}
                        onChange={(e) => setNewSkillImage(e.target.value)}
                      />
                      <label className="cursor-pointer bg-secondary hover:bg-secondary/80 px-3 py-2 rounded-sm text-foreground font-mono text-xs flex items-center gap-2 transition-colors border border-border">
                        <Upload size={14} />
                        {uploading ? "..." : "UPLOAD"}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleAddSkill(cat.id)}
                      className="flex-1 bg-primary text-primary-foreground text-xs font-mono py-2 rounded-sm hover:bg-primary/90"
                    >
                      SAVE_MODULE
                    </button>
                    <button
                      onClick={() => setActiveCatId(null)}
                      className="flex-1 bg-transparent border border-border text-foreground text-xs font-mono py-2 rounded-sm hover:bg-muted"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setActiveCatId(cat.id);
                  setNewSkillName("");
                  setNewSkillImage("");
                }}
                className="w-full py-2 border border-dashed border-border text-muted-foreground font-mono text-xs hover:text-foreground hover:border-primary/40 rounded-sm transition-all"
              >
                + ADD_MODULE
              </button>
            )}
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
};

export default SkillsManager;
