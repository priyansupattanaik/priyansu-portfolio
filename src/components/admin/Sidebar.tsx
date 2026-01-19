import {
  User,
  Briefcase,
  Code,
  Cpu,
  Award,
  Share2,
  LogOut,
  Terminal,
  X,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { id: "profile", label: "PROFILE_CONFIG", icon: User },
  { id: "projects", label: "PROJECT_Repo", icon: Code },
  { id: "experience", label: "EXP_LOGS", icon: Briefcase },
  { id: "skills", label: "SYS_MODULES", icon: Cpu },
  { id: "certifications", label: "CERT_KEYS", icon: Award },
  { id: "socials", label: "NET_LINKS", icon: Share2 },
];

const Sidebar = ({
  activeTab,
  setActiveTab,
  onLogout,
  isOpen,
  onClose,
}: SidebarProps) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-[100dvh] w-64 bg-black/90 border-r border-white/10 flex flex-col backdrop-blur-md transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0
        `}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between text-blue-500">
          <div className="flex items-center gap-3">
            <Terminal size={24} />
            <h1 className="font-mono font-bold tracking-wider">ADMIN_ROOT</h1>
          </div>
          {/* Close Button (Mobile Only) */}
          <button
            onClick={onClose}
            className="md:hidden text-white/50 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose(); // Close sidebar on selection (mobile)
              }}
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
    </>
  );
};

export default Sidebar;
