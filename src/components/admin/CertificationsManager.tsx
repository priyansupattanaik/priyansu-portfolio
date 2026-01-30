import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";
import { Loader2, Save, Trash2, Award, Pencil, X } from "lucide-react";

const CertificationsManager = () => {
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm = {
    title: "",
    issuer: "",
    date: "",
    verification_url: "",
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetchCerts();
  }, []);

  const fetchCerts = async () => {
    // MODIFIED: Sort by date descending (Latest first)
    const { data, error } = await supabase
      .from("certifications")
      .select("*")
      .order("date", { ascending: false });
    if (!error) setCerts(data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        const { error } = await supabase
          .from("certifications")
          .update(formData)
          .eq("id", editingId);

        if (error) throw error;
        toast.success("Certification updated");
      } else {
        // MODIFIED: Removed display_order logic
        const { error } = await supabase
          .from("certifications")
          .insert(formData);

        if (error) throw error;
        toast.success("Certification added");
      }

      setFormData(initialForm);
      setEditingId(null);
      fetchCerts();
    } catch (error) {
      toast.error("Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this certification?")) return;
    const { error } = await supabase
      .from("certifications")
      .delete()
      .eq("id", id);
    if (!error) {
      toast.success("Deleted");
      fetchCerts();
    }
  };

  const handleEdit = (cert: any) => {
    setEditingId(cert.id);
    setFormData({
      title: cert.title,
      issuer: cert.issuer,
      date: cert.date,
      verification_url: cert.verification_url || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-mono font-bold text-primary">
          {">"} CERT_KEYS
        </h2>
        {editingId && (
          <button
            onClick={handleCancelEdit}
            className="text-xs font-mono text-destructive flex items-center gap-1 hover:text-destructive/80"
          >
            <X size={14} /> CANCEL_EDIT
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      <div
        className={`border border-border p-6 rounded-sm transition-colors ${
          editingId ? "bg-primary/5 border-primary/30" : "bg-card"
        }`}
      >
        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Certificate Title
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
              Issuer (Org)
            </label>
            <input
              required
              value={formData.issuer}
              onChange={(e) =>
                setFormData({ ...formData, issuer: e.target.value })
              }
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Date Issued
            </label>
            <input
              required
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase">
              Verification URL
            </label>
            <input
              value={formData.verification_url}
              onChange={(e) =>
                setFormData({ ...formData, verification_url: e.target.value })
              }
              className="w-full bg-background border border-border p-2 rounded-sm text-foreground font-mono text-sm focus:border-primary/50 outline-none"
              placeholder="https://..."
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 bg-primary hover:bg-primary/90 text-primary-foreground font-mono py-2 rounded-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
            )}
            {editingId ? "UPDATE_CERTIFICATE" : "ADD_CERTIFICATE"}
          </button>
        </form>
      </div>

      {/* List - Standard (No Drag) */}
      <div className="space-y-4">
        {certs.map((cert) => (
          <div
            key={cert.id}
            className="bg-card border border-border p-4 rounded-sm hover:border-primary/30 transition-colors group relative flex items-center gap-4"
          >
            {/* Content */}
            <div className="flex items-start gap-3 flex-1">
              <div className="p-2 bg-primary/10 rounded-sm text-primary">
                <Award size={20} />
              </div>
              <div>
                <h3 className="text-foreground font-bold font-mono text-sm">
                  {cert.title}
                </h3>
                <p className="text-xs text-muted-foreground font-mono">
                  {cert.issuer} | {cert.date}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(cert)}
                className="p-1.5 bg-primary/10 text-primary hover:bg-primary/20 rounded-sm transition-colors"
                title="Edit"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => handleDelete(cert.id)}
                className="p-1.5 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-sm transition-colors"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CertificationsManager;
