
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Megaphone,
  Users,
  PhoneCall,
  Upload,
  ShieldCheck,
  Settings,
  Building2,
  LogOut,
  X,
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Campaigns", path: "/campaigns", icon: Megaphone },
  { label: "Leads", path: "/leads", icon: Users },
  { label: "Call History", path: "/calls", icon: PhoneCall },
  { label: "Upload Leads", path: "/upload", icon: Upload },
  { label: "Suppression List", path: "/suppression", icon: ShieldCheck },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Building2 size={23} />
          </div>

          <div>
            <h2>PropCall<span> AI</span></h2>
            <small>PROPERTY INTELLIGENCE</small>
          </div>

          <button
            className="mobile-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
                onClick={onClose}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">AI</div>
            <div>
              <strong>AI Assistant</strong>
              <small>Lead qualification engine</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>

          <div className="sidebar-footer">
            PropCall AI · Version 1.0
          </div>
        </div>
      </aside>
    </>
  );
}
