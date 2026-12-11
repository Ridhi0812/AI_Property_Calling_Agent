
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
  X,
  LogOut,
  CreditCard,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Campaigns", path: "/campaigns", icon: Megaphone },
  { label: "Leads", path: "/leads", icon: Users },
  { label: "Call History", path: "/calls", icon: PhoneCall },
  { label: "Upload Leads", path: "/upload", icon: Upload },
  { label: "Suppression List", path: "/suppression", icon: ShieldCheck },
  { label: "Subscription", path: "/subscription", icon: CreditCard },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate();

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch (error) {
    user = {};
  }

  const name = user.full_name || "User";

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
            <h2>
              Sales<span> Man</span>
            </h2>
            <small>PROPERTY INTELLIGENCE</small>
          </div>

          <button className="mobile-close" onClick={onClose}>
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
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user-info">
              <strong>{name}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
