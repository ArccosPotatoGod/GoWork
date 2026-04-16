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
  const iconLabels: Record<string, string> = {
    home: "首页",
    inbox: "收件箱",
    profile: "个人",
    timetable: "时间表",
    missions: "任务",
    settings: "设置",
  };

  return (
    <nav className="sidebar" role="navigation" aria-label="主导航">
      {menuItems.map((item) => {
        const IconComponent = item.icon;
        return (
          <button
            key={item.id}
            className={`sidebar-item ${active === item.id ? "active" : ""}`}
            onClick={() => onChange(item.id)}
            aria-label={iconLabels[item.id] || item.id}
            aria-current={active === item.id ? "page" : undefined}
          >
            <span className="icon">
              <IconComponent size={20} />
            </span>
          </button>
        );
      })}
    </nav>
  );
}