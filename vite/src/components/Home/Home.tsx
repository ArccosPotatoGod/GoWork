import { useMemo } from "react";
import { useMissionList } from "../MissionList/MissionList";
import { Mission, ShortProps, LongProps } from "../../types";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-react";
import { formatShortDate } from "../../utils/date";
import OverdueSection from "./OverdueSection";
import TodaySection from "./TodaySection";
import SevenDaysSection from "./SevenDaysSection";
import LongtermSection from "./LongtermSection";
import "./Home.css";

interface HomeStats {
  total: number;
  completed: number;
  pending: number;
  todayShortterm: Mission[];
  overdue: Mission[];
  longterm: Mission[];
  repeating: Mission[];
  within7Days: Mission[];
  dueWithin7Days: Mission[];
  dueWithin7DaysAll: Mission[];
}

export default function Home() {
  const { missions } = useMissionList();

  const stats = useMemo((): HomeStats => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const total = missions.length;
    const completed = missions.filter((m) => m.completed).length;
    const pending = total - completed;

    const shortterm = missions.filter(
      (m) =>
        m.type === "shortterm" &&
        !m.completed &&
        (m.timeProps as ShortProps).startTimeSet
    );

    // All non-completed shortterms (including those without start time set)
    const allShortterm = missions.filter(
      (m) =>
        m.type === "shortterm" &&
        !m.completed
    );

    const todayShortterm = shortterm.filter((m) => {
      const tp = m.timeProps as ShortProps;
      if (!tp.expectedStartTime) return false;
      const expected = new Date(tp.expectedStartTime);
      expected.setHours(0, 0, 0, 0);
      return expected.getTime() === today.getTime();
    });

    const overdue = allShortterm.filter((m) => {
      const tp = m.timeProps as ShortProps;
      const due = new Date(tp.dueDate);
      return due < today && !m.completed;
    });

    const within7Days = allShortterm.filter((m) => {
      const tp = m.timeProps as ShortProps;
      if (!tp.expectedStartTime) return false;
      const start = new Date(tp.expectedStartTime);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      return start >= today && start <= end;
    });

    const dueWithin7Days = allShortterm.filter((m) => {
      const tp = m.timeProps as ShortProps;
      const due = new Date(tp.dueDate);
      const sevenDaysLater = new Date(today);
      sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
      return due >= today && due <= sevenDaysLater;
    });

    const longterm = missions.filter((m) => m.type === "longterm" && !m.completed);
    const repeating = missions.filter((m) => m.type === "repeating" && !m.completed);

    const dueWithin7DaysLongterm = longterm.filter((m) => {
      const tp = m.timeProps as LongProps;
      const end = new Date(tp.endDate);
      const sevenDaysLater = new Date(today);
      sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
      return end >= today && end <= sevenDaysLater;
    });

    const dueWithin7DaysAll = [...dueWithin7Days, ...dueWithin7DaysLongterm];

    return { total, completed, pending, todayShortterm, overdue, longterm, repeating, within7Days, dueWithin7Days, dueWithin7DaysAll };
  }, [missions]);

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>你好</h1>
        <p className="date-display">{formatShortDate(new Date())}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon pending">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">待完成</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">已完成</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon today">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.todayShortterm.length}</span>
            <span className="stat-label">今日任务</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon overdue">
            <AlertCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.overdue.length}</span>
            <span className="stat-label">已逾期</span>
          </div>
        </div>
      </div>

      <div className="home-sections">
        <TodaySection todayShortterm={stats.todayShortterm} />
        <SevenDaysSection within7Days={stats.within7Days} dueWithin7DaysAll={stats.dueWithin7DaysAll} />
        <LongtermSection longterm={stats.longterm} />
        <OverdueSection overdue={stats.overdue} />
      </div>
    </div>
  );
}