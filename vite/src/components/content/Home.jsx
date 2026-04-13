import { useMemo } from "react";
import { useMissionList } from "./MissionList";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-react";
import "./Home.css";

const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

export default function Home() {
  const { missions } = useMissionList();

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const total = missions.length;
    const completed = missions.filter((m) => m.completed).length;
    const pending = total - completed;

    const shortterm = missions.filter((m) => m.type === "shortterm" && !m.completed && m.startTimeSet);
    const todayShortterm = shortterm.filter((m) => {
      const expected = new Date(m.timeProps.expectedStartTime);
      expected.setHours(0, 0, 0, 0);
      return expected.getTime() === today.getTime();
    });

    const overdue = shortterm.filter((m) => {
      const due = new Date(m.timeProps.dueDate);
      return due < today && !m.completed;
    });

    const longterm = missions.filter((m) => m.type === "longterm" && !m.completed);
    const repeating = missions.filter((m) => m.type === "repeating" && !m.completed);

    return { total, completed, pending, todayShortterm, overdue, shortterm, longterm, repeating };
  }, [missions]);

  const getLongtermProgress = (mission) => {
    const now = new Date();
    const start = new Date(mission.timeProps.startDate);
    const end = new Date(mission.timeProps.endDate);
    if (now < start) return 0;
    if (now >= end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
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
                  <span className="task-due">截止 {formatDate(m.timeProps.dueDate)}</span>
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
                  <span className="task-duration">{m.timeProps.expectedDuration}分钟</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.longterm.length > 0 && (
          <div className="home-section longterm-section">
            <h3>长期任务进度</h3>
            <div className="longterm-list">
              {stats.longterm.slice(0, 5).map((m) => (
                <div key={m.id} className="longterm-item">
                  <div className="longterm-header">
                    <span className="task-title">{m.title}</span>
                    <span className="progress-text">{getLongtermProgress(m)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${getLongtermProgress(m)}%` }} />
                  </div>
                </div>
              ))}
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