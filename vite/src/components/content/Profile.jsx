import { useMemo } from "react";
import { useMissionList } from "./MissionList";
import { User, CheckCircle, Clock, Target, TrendingUp } from "lucide-react";
import "./Profile.css";

const formatDate = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
};

export default function Profile() {
  const { missions } = useMissionList();

  const stats = useMemo(() => {
    const total = missions.length;
    const completed = missions.filter((m) => m.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const shortterm = missions.filter((m) => m.type === "shortterm");
    const longterm = missions.filter((m) => m.type === "longterm");
    const repeating = missions.filter((m) => m.type === "repeating");

    const completedShortterm = shortterm.filter((m) => m.completed).length;
    const completedLongterm = longterm.filter((m) => m.completed).length;
    const completedRepeating = repeating.filter((m) => m.completed).length;

    const totalDuration = missions
      .filter((m) => m.type === "shortterm" && m.completed)
      .reduce((sum, m) => sum + (m.timeProps.expectedDuration || 0), 0);

    const classes = [...new Set(missions.map((m) => m.class))];

    return {
      total,
      completed,
      pending,
      completionRate,
      shortterm,
      longterm,
      repeating,
      completedShortterm,
      completedLongterm,
      completedRepeating,
      totalDuration,
      classes,
    };
  }, [missions]);

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="avatar">
          <User size={40} />
        </div>
        <h1>个人中心</h1>
        <p>记录你的每一次进步</p>
      </div>

      <div className="stats-overview">
        <div className="overview-card main">
          <div className="overview-icon">
            <TrendingUp size={28} />
          </div>
          <div className="overview-info">
            <span className="overview-value">{stats.completionRate}%</span>
            <span className="overview-label">总完成率</span>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <Target size={20} />
            <span>任务概览</span>
          </div>
          <div className="stat-body">
            <div className="stat-row">
              <span>总任务数</span>
              <span className="value">{stats.total}</span>
            </div>
            <div className="stat-row">
              <span>已完成</span>
              <span className="value success">{stats.completed}</span>
            </div>
            <div className="stat-row">
              <span>待完成</span>
              <span className="value warning">{stats.pending}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <Clock size={20} />
            <span>任务耗时</span>
          </div>
          <div className="stat-body">
            <div className="stat-row">
              <span>已完成任务</span>
              <span className="value">{stats.completed}</span>
            </div>
            <div className="stat-row">
              <span>累计耗时</span>
              <span className="value">{Math.round(stats.totalDuration / 60)}小时</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <CheckCircle size={20} />
            <span>分类统计</span>
          </div>
          <div className="stat-body">
            <div className="stat-row">
              <span>分类数量</span>
              <span className="value">{stats.classes.length}</span>
            </div>
            <div className="stat-row">
              <span>短期任务</span>
              <span className="value">{stats.shortterm.length}</span>
            </div>
            <div className="stat-row">
              <span>长期任务</span>
              <span className="value">{stats.longterm.length}</span>
            </div>
            <div className="stat-row">
              <span>重复任务</span>
              <span className="value">{stats.repeating.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="category-breakdown">
        <h3>分类详情</h3>
        <div className="category-list">
          {stats.classes.length === 0 ? (
            <div className="empty">暂无分类</div>
          ) : (
            stats.classes.map((cls) => {
              const classMissions = missions.filter((m) => m.class === cls);
              const completed = classMissions.filter((m) => m.completed).length;
              const rate = classMissions.length > 0 ? Math.round((completed / classMissions.length) * 100) : 0;
              return (
                <div key={cls} className="category-item">
                  <div className="category-info">
                    <span className="category-name">{cls}</span>
                    <span className="category-count">{classMissions.length} 任务</span>
                  </div>
                  <div className="category-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${rate}%` }} />
                    </div>
                    <span className="progress-text">{rate}%</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}