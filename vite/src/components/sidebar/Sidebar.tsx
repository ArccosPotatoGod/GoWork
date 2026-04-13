import { LucideIcon } from "lucide-react";
import "./Sidebar.css";

interface MenuItem {
  id: string;
  icon: LucideIcon;
  label: React.ComponentType;
}

interface SidebarProps {
  active: string;
  onChange: (id: string) => void;
  menuItems: MenuItem[];
}

export default function Sidebar({ active, onChange, menuItems }: SidebarProps) {
  return (
    <div className="sidebar">
      {menuItems.map((item) => {
        const IconComponent = item.icon;
        return (
          <div
            key={item.id}
            className={`sidebar-item ${active === item.id ? "active" : ""}`}
            onClick={() => onChange(item.id)}
          >
            <span className="icon">
              <IconComponent size={20} />
            </span>
          </div>
        );
      })}
    </div>
  );
}