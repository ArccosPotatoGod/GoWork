import { useMemo } from "react";
import { useMissionList } from "../MissionList/MissionList";
import { Mission, ShortTermTimeProps, LongTermTimeProps } from "../../types";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-react";
import "./Home.css";

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

interface HomeStats {
  total: number;
  completed: number;
  pending: number;
  todayShortterm: Mission[];
  overdue: Mission[];
  longterm: Mission[];
  repeating: Mission[];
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
        (m.timeProps as ShortTermTimeProps).startTimeSet
    );
    const todayShortterm = shortterm.filter((m) => {
      const tp = m.timeProps as ShortTermTimeProps;
      if (!tp.expectedStartTime) return false;
      const expected = new Date(tp.expectedStartTime);
      expected.setHours(0, 0, 0, 0);
      return expected.getTime() === today.getTime();
    });

    const overdue = shortterm.filter((m) => {
      const tp = m.timeProps as ShortTermTimeProps;
      const due = new Date(tp.dueDate);
      return due < today && !m.completed;
    });

    const longterm = missions.filter((m) => m.type === "longterm" && !m.completed);
    const repeating = missions.filter((m) => m.type === "repeating" && !m.completed);

    return { total, completed, pending, todayShortterm, overdue, longterm, repeating };
  }, [missions]);

  const getLongtermProgress = (mission: Mission): number => {
    const tp = mission.timeProps as LongTermTimeProps;
    const now = new Date();
    const start = new Date(tp.startDate);
    const end = new Date(tp.endDate);
    if (now < start) return 0;
    if (now >= end) return 100;
    return Math.round(
      ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100
    );
  };

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>你好</h1>
        <p className="date-display">{formatDate(new Date())}</p>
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
        {stats.overdue.length > 0 && (
          <div className="home-section overdue-section">
            <h3>逾期任务</h3>
            <div className="task-list">
              {stats.overdue.slice(0, 5).map((m) => (
                <div key={m.id} className="task-item overdue">
                  <span className="task-title">{m.title}</span>
                  <span className="task-due">
                    截止 {formatDate((m.timeProps as ShortTermTimeProps).dueDate)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.todayShortterm.length > 0 && (
          <div className="home-section today-section">
            <h3>今日任务</h3>
            <div className="task-list">
              {stats.todayShortterm.map((m) => (
                <div key={m.id} className="task-item">
                  <span className="task-title">{m.title}</span>
                  <span className="task-duration">
                    {(m.timeProps as ShortTermTimeProps).expectedDuration}分钟
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.longterm.length > 0 && (
          <div className="home-section longterm-section">
            <h3>长期任务进度</h3>
            <div className="longterm-list">
              {stats.longterm.slice(0, 5).map((m) => {
                const progress = getLongtermProgress(m);
                return (
                  <div key={m.id} className="longterm-item">
                    <div className="longterm-header">
                      <span className="task-title">{m.title}</span>
                      <span className="progress-text">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {stats.total === 0 && (
          <div className="empty-state">
            <p>暂无任务，开始添加你的第一个任务吧</p>
          </div>
        )}
      </div>
    </div>
  );
}