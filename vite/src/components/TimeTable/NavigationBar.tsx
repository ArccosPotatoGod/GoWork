import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

interface NavigationBarProps {
  weekLabel: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

export default function NavigationBar({ weekLabel, onPrevWeek, onNextWeek, onToday }: NavigationBarProps) {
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
        <button className="nav-btn view-btn active">周视图</button>
      </div>
    </div>
  );
}