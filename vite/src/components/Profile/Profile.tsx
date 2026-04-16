import { useMemo } from "react";
import { useMissionList } from "../../model/mission/context";
import { useCategoryList } from "../../model/category/context";
import { ShortProps } from "../../model/types";
import { User, CheckCircle, Clock, Target, TrendingUp, ListTodo, Calendar, Flame } from "lucide-react";
import "./Profile.css";

interface ProfileStats {
  total: number;
  completed: number;
  pending: number;
  completionRate: number;
  shorttermCount: number;
  longtermCount: number;
  totalDuration: number;
  completedDuration: number;
  categoryCount: number;
  priorityBreakdown: Record<number, number>;
}

export default function Profile() {
  const { missions } = useMissionList();
  const { categories } = useCategoryList();

  const stats = useMemo((): ProfileStats => {
    const total = missions.length;
    const completed = missions.filter((m) => m.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const shorttermCount = missions.filter((m) => m.type === "shortterm").length;
    const longtermCount = missions.filter((m) => m.type === "longterm").length;

    const allDuration = missions
      .filter((m) => m.type === "shortterm")
      .reduce((sum, m) => sum + ((m.timeProps as ShortProps).expectedDuration || 0), 0);

    const completedDuration = missions
      .filter((m) => m.type === "shortterm" && m.completed)
      .reduce((sum, m) => sum + ((m.timeProps as ShortProps).expectedDuration || 0), 0);

    const priorityBreakdown: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    missions.forEach((m) => {
      if (priorityBreakdown[m.priority] !== undefined) {
        priorityBreakdown[m.priority]++;
      }
    });

    return {
      total,
      completed,
      pending,
      completionRate,
      shorttermCount,
      longtermCount,
      totalDuration: allDuration,
      completedDuration,
      categoryCount: categories.length,
      priorityBreakdown,
    };
  }, [missions, categories]);

  const todayStr = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" });
  }, []);

  const priorityLabels: Record<number, string> = {
    1: "重要且紧急",
    2: "重要不紧急",
    3: "紧急不重要",
    4: "不紧急不重要",
  };

  const priorityColors: Record<number, string> = {
    1: "var(--color-priority-1)",
    2: "var(--color-priority-2)",
    3: "var(--color-priority-3)",
    4: "var(--color-priority-4)",
  };

  const maxPriorityCount = Math.max(...Object.values(stats.priorityBreakdown), 1);

  return (
    <div className="profile-container">
      {/* Header */}
      <div className="profile-header">
        <div className="avatar">
          <User size={36} />
        </div>
        <div className="header-text">
          <h1>个人中心</h1>
          <p>记录你的每一次进步</p>
          <span className="date">{todayStr}</span>
        </div>
      </div>

      {/* Stats Overview Cards */}
      <div className="stats-overview">
        <div className="overview-card main">
          <div className="overview-icon">
            <TrendingUp size={24} />
          </div>
          <div className="overview-info">
            <span className="overview-value">{stats.completionRate}%</span>
            <span className="overview-label">总完成率</span>
          </div>
        </div>

        <div className="overview-card blue">
          <div className="overview-icon">
            <ListTodo size={24} />
          </div>
          <div className="overview-info">
            <span className="overview-value">{stats.pending}</span>
            <span className="overview-label">待完成任务</span>
          </div>
        </div>

        <div className="overview-card green">
          <div className="overview-icon">
            <CheckCircle size={24} />
          </div>
          <div className="overview-info">
            <span className="overview-value">{stats.completed}</span>
            <span className="overview-label">已完成</span>
          </div>
        </div>

        <div className="overview-card purple">
          <div className="overview-icon">
            <Flame size={24} />
          </div>
          <div className="overview-info">
            <span className="overview-value">{Math.round(stats.completedDuration / 60)}h</span>
            <span className="overview-label">累计投入</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        <div className="left-column">
          {/* Task Overview Card */}
          <div className="card">
            <div className="card-header">
              <Target size={20} className="icon" />
              <h3>任务概览</h3>
            </div>
            <div className="stat-row">
              <span className="label">
                <span className="dot" style={{ background: "var(--color-text-muted)" }} />
                总任务数
              </span>
              <span className="value primary">{stats.total}</span>
            </div>
            <div className="stat-row">
              <span className="label">
                <span className="dot" style={{ background: "var(--color-primary)" }} />
                短期任务
              </span>
              <span className="value">{stats.shorttermCount}</span>
            </div>
            <div className="stat-row">
              <span className="label">
                <span className="dot" style={{ background: "var(--color-accent)" }} />
                长期任务
              </span>
              <span className="value">{stats.longtermCount}</span>
            </div>
            <div className="stat-row">
              <span className="label">
                <span className="dot" style={{ background: "var(--color-warning)" }} />
                今日新增
              </span>
              <span className="value info">{stats.total > 0 ? "+" : "0"}</span>
            </div>
          </div>

          {/* Priority Breakdown Card */}
          <div className="card">
            <div className="card-header">
              <Clock size={20} className="icon" />
              <h3>优先级分布</h3>
            </div>
            <div className="priority-list">
              {[1, 2, 3, 4].map((p) => (
                <div key={p} className="priority-item">
                  <span className="label">{priorityLabels[p]}</span>
                  <div className="bar-container">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(stats.priorityBreakdown[p] / maxPriorityCount) * 100}%`,
                        background: priorityColors[p],
                      }}
                    />
                  </div>
                  <span className="count">{stats.priorityBreakdown[p]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="right-column">
          {/* Category Card */}
          <div className="card">
            <div className="card-header">
              <Calendar size={20} className="icon" />
              <h3>分类</h3>
            </div>
            {categories.length === 0 ? (
              <div className="empty">暂无分类</div>
            ) : (
              <div className="category-grid">
                {categories.map((cat) => {
                  const catMissions = missions.filter((m) => m.categoryId === cat.id);
                  return (
                    <div key={cat.id} className="category-chip">
                      <span className="emoji">{cat.emoji}</span>
                      <span>{cat.name}</span>
                      <span className="count">{catMissions.length}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Time Stats Card */}
          <div className="card">
            <div className="card-header">
              <Clock size={20} className="icon" />
              <h3>时间统计</h3>
            </div>
            <div className="stat-row">
              <span className="label">计划总耗时</span>
              <span className="value">{Math.round(stats.totalDuration / 60)}小时</span>
            </div>
            <div className="stat-row">
              <span className="label">已完成耗时</span>
              <span className="value success">{Math.round(stats.completedDuration / 60)}小时</span>
            </div>
            <div className="stat-row">
              <span className="label">完成效率</span>
              <span className="value warning">
                {stats.totalDuration > 0
                  ? Math.round((stats.completedDuration / stats.totalDuration) * 100)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}