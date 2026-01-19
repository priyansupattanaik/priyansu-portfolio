import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { uploadFile } from "../../lib/storage";
import { toast } from "sonner";
import { Loader2, Plus, Save, Trash2, Upload, Cpu, X } from "lucide-react";

const SkillsManager = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // State for creating a NEW Category
  const [newCategory, setNewCategory] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Code"); // Default icon

  // State for adding a NEW Skill to a specific Category
  const [activeCatId, setActiveCatId] = useState<string | null>(null);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillImage, setNewSkillImage] = useState("");

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    // Fetch categories with their nested skills
    const { data, error } = await supabase
      .from("skill_categories")
      .select("*, skills(*)")
      .order("display_order");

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
    if (!confirm("Delete this entire category and all its skills?")) return;
    const { error } = await supabase
      .from("skill_categories")
      .delete()
      .eq("id", id);
    if (!error) {
      toast.success("Category deleted");
      fetchSkills();
    }
  };

  // --- Skill Actions ---
  const handleAddSkill = async (categoryId: string) => {
    if (!newSkillName) return;

    const { error } = await supabase.from("skills").insert({
      category_id: categoryId,
      name: newSkillName,
      image_url: newSkillImage,
    });

    if (error) toast.error("Failed to add skill");
    else {
      toast.success("Skill added");
      setNewSkillName("");
      setNewSkillImage("");
      setActiveCatId(null); // Close the form
      fetchSkills();
    }
  };

  const handleDeleteSkill = async (id: string) => {
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (!error) {
      toast.success("Skill deleted");
      fetchSkills();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    try {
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
      <h2 className="text-2xl font-mono font-bold text-blue-500">
        {">"} SYS_MODULES (SKILLS)
      </h2>

      {/* 1. Add Category Form */}
      <div className="bg-black/20 border border-white/10 p-6 rounded-sm">
        <h3 className="text-white font-mono font-bold mb-4 flex items-center gap-2">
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="e.g. Server"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-mono py-2 px-4 rounded-sm flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Plus size={16} />
            )}{" "}
            ADD
          </button>
        </form>
      </div>

      {/* 2. Categories List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-black/20 border border-white/10 rounded-sm p-4 flex flex-col h-full"
          >
            <div className="flex justify-between items-start mb-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-white font-mono font-bold">{cat.name}</h3>
                <span className="text-xs text-muted-foreground font-mono">
                  Icon: {cat.icon_name}
                </span>
              </div>
              <button
                onClick={() => handleDeleteCategory(cat.id)}
                className="text-red-400 hover:bg-red-500/10 p-2 rounded-sm transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Skills Grid */}
            <div className="flex-1 space-y-2 mb-4">
              {cat.skills &&
                cat.skills.map((skill: any) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between bg-white/5 p-2 rounded-sm border border-white/5 group"
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={skill.image_url || "/placeholder.svg"}
                        className="w-5 h-5 object-contain"
                        alt=""
                      />
                      <span className="text-sm text-gray-300 font-mono">
                        {skill.name}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteSkill(skill.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
            </div>

            {/* Add Skill Area */}
            {activeCatId === cat.id ? (
              <div className="bg-blue-500/5 p-3 rounded-sm border border-blue-500/20 animate-in fade-in zoom-in-95 duration-200">
                <input
                  autoFocus
                  className="w-full bg-black/50 border border-white/10 p-2 rounded-sm text-white font-mono text-xs mb-2 outline-none"
                  placeholder="Skill Name (e.g. Redis)"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                />
                <div className="flex items-center gap-2 mb-2">
                  {newSkillImage && (
                    <img
                      src={newSkillImage}
                      className="w-6 h-6 object-contain"
                    />
                  )}
                  <label className="cursor-pointer text-[10px] bg-white/10 hover:bg-white/20 px-2 py-1 rounded-sm text-white font-mono flex items-center gap-1">
                    <Upload size={10} /> {uploading ? "..." : "ICON"}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddSkill(cat.id)}
                    className="flex-1 bg-blue-600 text-white text-xs font-mono py-1 rounded-sm hover:bg-blue-700"
                  >
                    SAVE
                  </button>
                  <button
                    onClick={() => setActiveCatId(null)}
                    className="flex-1 bg-transparent border border-white/10 text-white text-xs font-mono py-1 rounded-sm hover:bg-white/5"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setActiveCatId(cat.id);
                  setNewSkillName("");
                  setNewSkillImage("");
                }}
                className="w-full py-2 border border-dashed border-white/20 text-muted-foreground font-mono text-xs hover:text-white hover:border-white/40 rounded-sm transition-all"
              >
                + ADD_MODULE
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsManager;
