import { useState, useMemo } from "react";
import { useMissionList } from "./MissionList";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import "./TimeTable.css";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

const getWeekDates = (startDate) => {
  const dates = [];
  const start = new Date(startDate);
  start.setDate(start.getDate() - start.getDay() + 1); // Monday
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
};

const getDateKey = (date) => {
  return formatDate(date);
};

const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;
  return getDateKey(date1) === getDateKey(date2);
};

const getDayName = (date) => {
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return days[date.getDay()];
};

const getWeekLabel = (weekDates) => {
  if (!weekDates || weekDates.length === 0) return "";
  const first = weekDates[0];
  const last = weekDates[6];
  const firstMonth = first.getMonth() + 1;
  const lastMonth = last.getMonth() + 1;
  if (firstMonth === lastMonth) {
    return `${first.getFullYear()}年${firstMonth}月`;
  }
  return `${first.getFullYear()}年${firstMonth}月 - ${lastMonth}月`;
};

export default function TimeTable() {
  const { missions } = useMissionList();
  const [currentDate, setCurrentDate] = useState(new Date());

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  const weekLabel = useMemo(() => getWeekLabel(weekDates), [weekDates]);

  const shorttermMissions = useMemo(
    () => missions.filter((m) => m.type === "shortterm" && !m.completed),
    [missions]
  );

  const longtermMissions = useMemo(
    () => missions.filter((m) => m.type === "longterm" && !m.completed),
    [missions]
  );

  const goToPrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Get shortterm tasks for a specific day
  const getTasksForDay = (date) => {
    return shorttermMissions.filter((m) =>
      isSameDay(m.timeProps.expectedStartTime, date)
    );
  };

  // Calculate position and height for a task block
  const getTaskStyle = (mission) => {
    const expectedStartTime = new Date(mission.timeProps.expectedStartTime);
    const startHour = expectedStartTime.getHours();
    const startMinute = expectedStartTime.getMinutes();
    const duration = mission.timeProps.expectedDuration || 60;

    const top = startHour * 60 + startMinute; // 1px per minute
    const height = Math.max(duration, 20); // min height 20px

    return { top: `${top}px`, height: `${height}px` };
  };

  // Check if a date is today
  const isToday = (date) => {
    return isSameDay(date, new Date());
  };

  // Get long-term task progress
  const getLongtermProgress = (mission) => {
    const now = new Date();
    const start = new Date(mission.timeProps.startDate);
    const end = new Date(mission.timeProps.endDate);
    if (now < start) return 0;
    if (now >= end) return 100;
    const total = end - start;
    const elapsed = now - start;
    return Math.round((elapsed / total) * 100);
  };

  const renderWeekView = () => {
    return (
      <div className="week-view">
        {/* Shortterm tasks timeline */}
        <div className="timeline-section">
          <div className="section-header">
            <h3>短期任务</h3>
            <span className="task-count">{shorttermMissions.length} 个任务</span>
          </div>
          <div className="timeline-container">
            <div className="time-axis">
              {HOURS.map((hour) => (
                <div key={hour} className="time-label">
                  {hour}:00
                </div>
              ))}
            </div>
            <div className="days-columns">
              {weekDates.map((date) => {
                const dayTasks = getTasksForDay(date);
                return (
                  <div
                    key={getDateKey(date)}
                    className={`day-column ${isToday(date) ? "today" : ""}`}
                  >
                    <div className="day-header">
                      <span className="day-name">{getDayName(date)}</span>
                      <span className={`day-number ${isToday(date) ? "today" : ""}`}>
                        {date.getDate()}
                      </span>
                    </div>
                    <div className="day-timeline">
                      {HOURS.map((hour) => (
                        <div key={hour} className="hour-cell" />
                      ))}
                      {dayTasks.map((mission) => (
                        <div
                          key={mission.id}
                          className="task-block shortterm"
                          style={getTaskStyle(mission)}
                          title={`${mission.title} (${mission.timeProps.expectedDuration}分钟)`}
                        >
                          <span className="task-block-title">{mission.title}</span>
                          <span className="task-block-time">
                            {mission.timeProps.expectedDuration}分钟
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Longterm tasks list */}
        <div className="longterm-section">
          <div className="section-header">
            <h3>长期任务</h3>
            <span className="task-count">{longtermMissions.length} 个任务</span>
          </div>
          <div className="longterm-list">
            {longtermMissions.length === 0 ? (
              <div className="empty-state">暂无长期任务</div>
            ) : (
              longtermMissions.map((mission) => {
                const progress = getLongtermProgress(mission);
                return (
                  <div key={mission.id} className="longterm-card">
                    <div className="longterm-info">
                      <div className="longterm-title">{mission.title}</div>
                      <div className="longterm-dates">
                        {formatDate(mission.timeProps.startDate)} 至{" "}
                        {formatDate(mission.timeProps.endDate)}
                      </div>
                    </div>
                    <div className="longterm-progress-container">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="progress-text">{progress}%</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="timetable-container">
      <div className="timetable-nav">
        <div className="nav-left">
          <button className="nav-btn today-btn" onClick={goToToday}>
            <Calendar size={16} />
            今天
          </button>
        </div>
        <div className="nav-center">
          <button className="nav-btn arrow-btn" onClick={goToPrevWeek}>
            <ChevronLeft size={20} />
          </button>
          <span className="week-label">{weekLabel}</span>
          <button className="nav-btn arrow-btn" onClick={goToNextWeek}>
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="nav-right">
          <button className="nav-btn view-btn active">周视图</button>
        </div>
      </div>

      <div className="timetable-content">{renderWeekView()}</div>
    </div>
  );
}