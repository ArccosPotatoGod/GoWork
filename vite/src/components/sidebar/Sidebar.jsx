import React from "react";
import "./Sidebar.css";

export default function Sidebar({ active, onChange, menuItems }) {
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