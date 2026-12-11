
import { Menu, Bell, Search } from "lucide-react";

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  let user: any = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const name = user.full_name || "User";

  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenuClick}>
        <Menu size={21} />
      </button>

      <div className="topbar-search">
        <Search size={17} />
        <input placeholder="Search campaigns, leads..." />
        <kbd>⌘ K</kbd>
      </div>

      <div className="topbar-right">
        <button className="icon-button">
          <Bell size={19} />
        </button>

        <div className="profile">
          <div className="avatar">
            {name.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{name}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
