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
  { id: "profile", label: "Profile", icon: User },
  { id: "projects", label: "Projects", icon: Code },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Cpu },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "socials", label: "Socials", icon: Share2 },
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
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-[100dvh] w-64 max-w-[85vw] 
          bg-background/95 backdrop-blur-xl border-r border-border/40 
          flex flex-col transition-transform duration-300 ease-out shadow-2xl
          ${isOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0
        `}
      >
        <div className="p-6 border-b border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Terminal size={20} className="text-primary" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">Admin<span className="text-primary">Panel</span></h1>
          </div>
          {/* Close Button (Mobile Only) */}
          <button
            onClick={onClose}
            className="md:hidden text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-muted-foreground mb-4 px-2 uppercase tracking-wider">
            Menu
          </div>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose(); // Close sidebar on selection (mobile)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                activeTab === item.id
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon 
                size={18} 
                className={`transition-colors ${
                  activeTab === item.id ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                }`}
              />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border/40">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut size={18} /> 
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
