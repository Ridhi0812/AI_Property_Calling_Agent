
import { Menu, Search, Bell } from "lucide-react";

export default function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      {/* Mobile menu button */}
      <button className="menu-button" onClick={onMenuClick}>
        <Menu size={21} />
      </button>

      {/* Search bar */}
      <div className="topbar-search">
        <Search size={17} />
        <input
          type="text"
          placeholder="Search campaigns, leads..."
        />
        <kbd>⌘ K</kbd>
      </div>

      {/* Notifications */}
      <div className="topbar-right">
        <button className="icon-button">
          <Bell size={19} />
        </button>
      </div>
    </header>
  );
}
