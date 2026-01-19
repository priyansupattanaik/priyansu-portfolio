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
        // UPDATE Logic
        const { error } = await supabase
          .from("certifications")
          .update({
            title: formData.title,
            issuer: formData.issuer,
            date: formData.date,
            verification_url: formData.verification_url,
          })
          .eq("id", editingId);

        if (error) throw error;
        toast.success("Certification updated");
      } else {
        // CREATE Logic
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
      console.error(error);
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
    // Scroll to the form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-mono font-bold text-blue-500">
          {">"} CERT_KEYS
        </h2>
        {editingId && (
          <button
            onClick={handleCancelEdit}
            className="text-xs font-mono text-red-400 flex items-center gap-1 hover:text-red-300 bg-red-500/10 px-3 py-1 rounded-sm"
          >
            <X size={14} /> CANCEL_EDIT
          </button>
        )}
      </div>

      {/* Form Section */}
      <div
        className={`border border-white/10 p-6 rounded-sm transition-all duration-300 ${editingId ? "bg-blue-900/10 border-blue-500/30" : "bg-black/20"}`}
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="e.g. AWS Certified Developer"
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="e.g. Amazon Web Services"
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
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
              className="w-full bg-black/40 border border-white/10 p-2 rounded-sm text-white font-mono text-sm focus:border-blue-500/50 outline-none"
              placeholder="https://..."
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`md:col-span-2 text-white font-mono py-2 rounded-sm flex items-center justify-center gap-2 transition-all ${editingId ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : editingId ? (
              <Save size={16} />
            ) : (
              <Award size={16} />
            )}
            {editingId ? "UPDATE_CERTIFICATE" : "ADD_CERTIFICATE"}
          </button>
        </form>
      </div>

      {/* List Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certs.map((cert) => (
          <div
            key={cert.id}
            className="bg-black/20 border border-white/5 p-4 rounded-sm hover:border-blue-500/30 transition-colors group relative"
          >
            {/* Action Buttons (Edit/Delete) */}
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(cert)}
                className="p-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-sm transition-colors"
                title="Edit Certification"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => handleDelete(cert.id)}
                className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-sm transition-colors"
                title="Delete Certification"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-500/10 rounded-sm text-blue-400">
                <Award size={20} />
              </div>
              <div>
                <h3 className="text-white font-bold font-mono text-sm pr-12">
                  {cert.title}
                </h3>
                <p className="text-xs text-muted-foreground font-mono">
                  {cert.issuer} | {cert.date}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CertificationsManager;
