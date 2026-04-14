import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, ChevronDown } from "lucide-react";

export type ViewMode = "week" | "fourQuadrants";

interface NavigationBarProps {
  weekLabel: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const VIEW_OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "week", label: "周视图" },
  { value: "fourQuadrants", label: "四象限" },
];

export default function NavigationBar({ weekLabel, onPrevWeek, onNextWeek, onToday, view, onViewChange }: NavigationBarProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <div className="timetable-nav">
      <div className="nav-left">
        <button className="nav-btn today-btn" onClick={onToday}>
          <Calendar size={16} />
          今天
        </button>
      </div>
      <div className="nav-center">
        <button className="nav-btn arrow-btn" onClick={onPrevWeek}>
          <ChevronLeft size={20} />
        </button>
        <span className="week-label">{weekLabel}</span>
        <button className="nav-btn arrow-btn" onClick={onNextWeek}>
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="nav-right">
        <div className="view-dropdown">
          <button
            className="nav-btn view-btn active"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {VIEW_OPTIONS.find((o) => o.value === view)?.label}
            <ChevronDown size={14} />
          </button>
          {showDropdown && (
            <div className="view-dropdown-menu">
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  className={`view-dropdown-item ${view === option.value ? "active" : ""}`}
                  onClick={() => {
                    onViewChange(option.value);
                    setShowDropdown(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
