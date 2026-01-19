import {
  User,
  Briefcase,
  Code,
  Cpu,
  Award,
  Share2,
  LogOut,
  Terminal,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

const menuItems = [
  { id: "profile", label: "PROFILE_CONFIG", icon: User },
  { id: "projects", label: "PROJECT_Repo", icon: Code },
  { id: "experience", label: "EXP_LOGS", icon: Briefcase },
  { id: "skills", label: "SYS_MODULES", icon: Cpu },
  { id: "certifications", label: "CERT_KEYS", icon: Award },
  { id: "socials", label: "NET_LINKS", icon: Share2 },
];

const Sidebar = ({ activeTab, setActiveTab, onLogout }: SidebarProps) => {
  return (
    <aside className="w-64 bg-black/40 border-r border-white/10 flex flex-col h-screen fixed left-0 top-0 backdrop-blur-md">
      <div className="p-6 border-b border-white/10 flex items-center gap-3 text-blue-500">
        <Terminal size={24} />
        <h1 className="font-mono font-bold tracking-wider">ADMIN_ROOT</h1>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm font-mono text-sm transition-all ${
              activeTab === item.id
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                : "text-muted-foreground hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon size={16} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-sm font-mono text-sm transition-colors border border-transparent hover:border-red-500/20"
        >
          <LogOut size={16} /> TERMINATE
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
