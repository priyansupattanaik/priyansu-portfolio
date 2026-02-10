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
    <div className="min-h-screen bg-background flex">
      {/* Mobile Header / Toggle Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/40 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-primary">
          <span className="text-foreground">Admin</span>Panel
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 text-foreground/80 border border-border/40 rounded-md hover:bg-accent hover:text-accent-foreground"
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
      <main className="flex-1 w-full md:ml-64 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto min-h-screen">
        <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-20 space-y-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-foreground capitalize">
              {activeTab} Management
            </h2>
            <div className="text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
              System Active
            </div>
          </div>
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
