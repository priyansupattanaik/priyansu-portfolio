import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar";
import ProfileEditor from "../components/admin/ProfileEditor";
import ProjectsManager from "../components/admin/ProjectsManager";
import ExperienceManager from "../components/admin/ExperienceManager";
import SkillsManager from "../components/admin/SkillsManager"; // Import
import CertificationsManager from "../components/admin/CertificationsManager"; // Import
import SocialsManager from "../components/admin/SocialsManager"; // Import

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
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
        return <SkillsManager />; // Active
      case "certifications":
        return <CertificationsManager />; // Active
      case "socials":
        return <SocialsManager />; // Active
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex font-mono">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen bg-grid-white/[0.02]">
        <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
