import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "../components/admin/Sidebar";
import ProfileEditor from "../components/admin/ProfileEditor";
import ProjectsManager from "../components/admin/ProjectsManager";
import ExperienceManager from "../components/admin/ExperienceManager";
import SkillsManager from "../components/admin/SkillsManager";
import CertificationsManager from "../components/admin/CertificationsManager";
import SocialsManager from "../components/admin/SocialsManager";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Attempt to sign out from Supabase
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Always navigate to login, even if Supabase errors out
      navigate("/login");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return <ProfileEditor />;
      case "projects":
        return <ProjectsManager />;
      case "experience":
        return <ExperienceManager />;
      case "skills":
        return <SkillsManager />;
      case "certifications":
        return <CertificationsManager />;
      case "socials":
        return <SocialsManager />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex font-mono">
      {/* Mobile Header / Toggle Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-white/10 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-blue-500 font-bold">
          {">"} ADMIN_PANEL
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 text-white border border-white/10 rounded-sm hover:bg-white/5"
        >
          <Menu size={20} />
        </button>
      </div>

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full md:ml-64 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto min-h-screen bg-grid-white/[0.02]">
        <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
