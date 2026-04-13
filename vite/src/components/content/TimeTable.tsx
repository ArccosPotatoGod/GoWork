import { useState, useMemo, useEffect } from "react";
import { useMissionList, useMissionDispatch } from "./MissionList";
import { Mission, ShortTermTimeProps, LongTermTimeProps } from "../../types";
import { ChevronLeft, ChevronRight, Calendar, Clock, X, GripVertical } from "lucide-react";
import "./TimeTable.css";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const getWeekDates = (startDate: Date): Date[] => {
  const dates: Date[] = [];
  const start = new Date(startDate);
  start.setDate(start.getDate() - start.getDay() + 1);
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
};

const getDateKey = (date: Date): string => {
  return formatDate(date);
};

const isSameDay = (date1: Date | null | undefined, date2: Date | null | undefined): boolean => {
  if (!date1 || !date2) return false;
  return getDateKey(date1) === getDateKey(date2);
};

const getDayName = (date: Date): string => {
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return days[date.getDay()];
};

const getWeekLabel = (weekDates: Date[]): string => {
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

// 30分钟吸附
const snapToHalfHour = (minute: number): number => {
  if (minute <= 7) return 0;
  if (minute >= 53) return 60;
  if (minute >= 23 && minute <= 37) return 30;
  return -1;
};

// 计算任务在时间轴上的样式
const getTaskStyle = (mission: Mission): { top: string; height: string } => {
  const tp = mission.timeProps as ShortTermTimeProps;
  const expectedStartTime = tp.expectedStartTime ? new Date(tp.expectedStartTime) : new Date();
  const startHour = expectedStartTime.getHours();
  const startMinute = expectedStartTime.getMinutes();
  const duration = tp.expectedDuration || 60;

  const top = startHour * 60 + startMinute;
  const height = Math.max(duration, 20);

  return { top: `${top}px`, height: `${height}px` };
};

// 检查是否是今天
const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

// 获取长期任务进度
const getLongtermProgress = (mission: Mission): number => {
  const tp = mission.timeProps as LongTermTimeProps;
  const now = new Date();
  const start = new Date(tp.startDate);
  const end = new Date(tp.endDate);
  if (now < start) return 0;
  if (now >= end) return 100;
  return Math.round(((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100);
};

// 未排时间的任务卡片（可拖拽）
interface DraggableTaskProps {
  mission: Mission;
}

const DraggableTask = ({ mission }: DraggableTaskProps) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("missionId", mission.id);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="draggable-task" draggable onDragStart={handleDragStart}>
      <GripVertical size={14} className="drag-handle" />
      <div className="task-info">
        <span className="task-name">{mission.title}</span>
        <span className="task-duration">
          {(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
        </span>
      </div>
    </div>
  );
};

interface DropPreview {
  date: string;
  hour: number;
  minute: number;
  top: number;
}

// 排程面板
interface SchedulePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SchedulePanel = ({ isOpen, onClose }: SchedulePanelProps) => {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [dropPreview, setDropPreview] = useState<DropPreview | null>(null);

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  const weekLabel = useMemo(() => getWeekLabel(weekDates), [weekDates]);

  // 未排时间的短期任务
  const unscheduledTasks = useMemo(
    () => missions.filter((m) => m.type === "shortterm" && !m.completed && !(m.timeProps as ShortTermTimeProps).startTimeSet),
    [missions]
  );

  // 已排时间的短期任务
  const scheduledTasks = useMemo(
    () => missions.filter((m) => m.type === "shortterm" && !m.completed && (m.timeProps as ShortTermTimeProps).startTimeSet),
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

  const goToToday = () => setCurrentDate(new Date());

  // 获取某天的已排任务
  const getTasksForDay = (date: Date) => {
    return scheduledTasks.filter((m) => isSameDay((m.timeProps as ShortTermTimeProps).expectedStartTime, date));
  };

  // 处理拖拽进入
  const handleDragOver = (e: React.DragEvent, date: Date) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTarget(getDateKey(date));
  };

  const handleDragLeave = () => {
    setDropTarget(null);
    setDropPreview(null);
  };

  // 计算放置位置的时间
  const calculateDropTime = (e: React.DragEvent, date: Date): Date => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const totalMinutes = Math.floor(y);

    let hour = Math.floor(totalMinutes / 60);
    let minute = totalMinutes % 60;

    // 30分钟吸附
    const snapped = snapToHalfHour(minute);
    if (snapped !== -1) {
      if (snapped === 60) {
        hour += 1;
        minute = 0;
      } else {
        minute = snapped;
      }
    }

    // 创建新的日期对象，保留原日期的年月日
    const dropDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, 0, 0);
    return dropDate;
  };

  // 处理放置
  const handleDrop = (e: React.DragEvent, date: Date) => {
    e.preventDefault();
    e.stopPropagation();

    const missionId = e.dataTransfer.getData("missionId");
    if (!missionId) return;

    const mission = missions.find((m) => m.id === missionId);
    if (!mission) return;

    const dropTime = calculateDropTime(e, date);
    const tp = mission.timeProps as ShortTermTimeProps;

    dispatch({
      type: "UPDATE",
      payload: {
        ...mission,
        timeProps: {
          ...tp,
          expectedStartTime: dropTime,
          startTimeSet: true,
        },
      },
    });

    setDropTarget(null);
    setDropPreview(null);
  };

  // 鼠标移动时更新预览
  const handleMouseMove = (e: React.MouseEvent, date: Date) => {
    if (!dropTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const totalMinutes = Math.floor(y);
    const rawMinute = totalMinutes % 60;
    const hour = Math.floor(totalMinutes / 60);
    const snapped = snapToHalfHour(rawMinute);

    let displayMinute: number;
    let displayHour: number;
    let top: number;

    if (snapped === -1) {
      displayMinute = rawMinute;
      displayHour = hour;
      top = totalMinutes;
    } else if (snapped === 60) {
      displayMinute = 0;
      displayHour = hour + 1;
      top = (hour + 1) * 60;
    } else {
      displayMinute = snapped;
      displayHour = hour;
      top = hour * 60 + snapped;
    }

    setDropPreview({
      date: getDateKey(date),
      hour: displayHour,
      minute: displayMinute,
      top: top,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="schedule-panel-overlay" onClick={onClose}>
      <div className="schedule-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>排程</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="panel-content">
          {/* 左侧：未排任务列表 */}
          <div className="unscheduled-list">
            <div className="list-header">
              <Clock size={16} />
              <span>待排任务</span>
              <span className="count">{unscheduledTasks.length}</span>
            </div>
            <div className="list-body">
              {unscheduledTasks.length === 0 ? (
                <div className="empty">暂无待排任务</div>
              ) : (
                unscheduledTasks.map((m) => <DraggableTask key={m.id} mission={m} />)
              )}
            </div>
          </div>

          {/* 右侧：周视图 */}
          <div className="panel-week-view">
            <div className="week-nav">
              <button className="nav-btn" onClick={goToPrevWeek}>
                <ChevronLeft size={18} />
              </button>
              <span className="week-label">{weekLabel}</span>
              <button className="nav-btn" onClick={goToNextWeek}>
                <ChevronRight size={18} />
              </button>
              <button className="today-btn" onClick={goToToday}>
                今天
              </button>
            </div>

            <div className="week-grid">
              <div className="time-axis">
                {HOURS.map((hour) => (
                  <div key={hour} className="time-label">
                    {hour}:00
                  </div>
                ))}
              </div>
              {weekDates.map((date) => {
                const dayTasks = getTasksForDay(date);
                const isDropTarget = dropTarget === getDateKey(date);
                return (
                  <div
                    key={getDateKey(date)}
                    className={`day-column ${isToday(date) ? "today" : ""} ${isDropTarget ? "drop-target" : ""}`}
                    onDragOver={(e) => handleDragOver(e, date)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, date)}
                    onMouseMove={(e) => handleMouseMove(e, date)}
                    onMouseUp={() => {
                      setDropTarget(null);
                      setDropPreview(null);
                    }}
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
                      {/* 30分钟分割线 */}
                      {HOURS.map((hour) => (
                        <div
                          key={`half-${hour}`}
                          className="half-hour-line"
                          style={{ top: `${hour * 60 + 30}px` }}
                        />
                      ))}
                      {dayTasks.map((mission) => (
                        <div
                          key={mission.id}
                          className="task-block shortterm"
                          style={getTaskStyle(mission)}
                          title={`${mission.title} (${(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟)`}
                        >
                          <span className="task-block-title">{mission.title}</span>
                        </div>
                      ))}
                      {/* 放置预览 */}
                      {dropPreview && isDropTarget && (
                        <div className="drop-preview" style={{ top: `${dropPreview.top}px` }}>
                          <span>
                            {String(dropPreview.hour).padStart(2, "0")}:
                            {String(dropPreview.minute).padStart(2, "0")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 主组件
export default function TimeTable() {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showSchedulePanel, setShowSchedulePanel] = useState(false);
  const [reschedulePreview, setReschedulePreview] = useState<{ date: Date; hour: number; minute: number; top: number; cardHeight: number } | null>(null);
  const [draggingCard, setDraggingCard] = useState<{ mission: Mission; cardEl: HTMLDivElement; x: number; y: number; cardWidth: number; cardHeight: number } | null>(null);

  // 全局指针事件处理拖拽
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!draggingCard) return;

      setDraggingCard((prev) => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);

      // 计算并更新预览线
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const timeline = target?.closest(".day-timeline");
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const dragImageTop = e.clientY - draggingCard.cardHeight / 2;
        const y = dragImageTop - rect.top;
        const totalMinutes = Math.floor(y);
        const rawMinute = totalMinutes % 60;
        const hour = Math.floor(totalMinutes / 60);
        const snapped = snapToHalfHour(rawMinute);

        let displayMinute: number;
        let displayHour: number;
        let top: number;

        if (snapped === -1) {
          displayMinute = rawMinute;
          displayHour = hour;
          top = totalMinutes;
        } else if (snapped === 60) {
          displayMinute = 0;
          displayHour = hour + 1;
          top = (hour + 1) * 60;
        } else {
          displayMinute = snapped;
          displayHour = hour;
          top = hour * 60 + snapped;
        }

        const dayColumn = timeline.closest(".day-column");
        const dateAttr = dayColumn?.getAttribute("data-date");
        const date = dateAttr ? new Date(dateAttr) : new Date();

        setReschedulePreview({ date, hour: displayHour, minute: displayMinute, top, cardHeight: draggingCard.cardHeight });
      } else {
        setReschedulePreview(null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!draggingCard) return;

      const target = document.elementFromPoint(e.clientX, e.clientY);
      const timeline = target?.closest(".day-timeline");
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const dragImageTop = e.clientY - draggingCard.cardHeight / 2;
        const y = dragImageTop - rect.top;
        const totalMinutes = Math.floor(y);
        const rawMinute = totalMinutes % 60;
        const hour = Math.floor(totalMinutes / 60);
        const snapped = snapToHalfHour(rawMinute);

        let minute = rawMinute;
        let finalHour = hour;
        if (snapped !== -1) {
          if (snapped === 60) {
            minute = 0;
            finalHour = hour + 1;
          } else {
            minute = snapped;
          }
        }

        // 从 timeline 元素获取日期
        const dayColumn = timeline.closest(".day-column");
        const dateAttr = dayColumn?.getAttribute("data-date");
        const date = dateAttr ? new Date(dateAttr) : new Date();

        const dropTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), finalHour, minute, 0, 0);
        const tp = draggingCard.mission.timeProps as ShortTermTimeProps;

        dispatch({
          type: "UPDATE",
          payload: {
            ...draggingCard.mission,
            timeProps: {
              ...tp,
              expectedStartTime: dropTime,
              startTimeSet: true,
            },
          },
        });
      }

      setDraggingCard(null);
      setReschedulePreview(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [draggingCard, dispatch]);

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  const weekLabel = useMemo(() => getWeekLabel(weekDates), [weekDates]);

  const shorttermMissions = useMemo(
    () => missions.filter((m) => m.type === "shortterm" && !m.completed && (m.timeProps as ShortTermTimeProps).startTimeSet),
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

  const goToToday = () => setCurrentDate(new Date());

  // Pointer down handler for task blocks
  const handlePointerDown = (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => {
    e.preventDefault();
    e.stopPropagation();
    cardEl.setPointerCapture(e.pointerId);

    const rect = cardEl.getBoundingClientRect();
    const cardWidth = rect.width;
    const cardHeight = rect.height;

    setDraggingCard({ mission, cardEl, x: e.clientX, y: e.clientY, cardWidth, cardHeight });
    setReschedulePreview({ date: new Date(), hour: 0, minute: 0, top: 0, cardHeight });
  };

  const getTasksForDay = (date: Date) => {
    return shorttermMissions.filter((m) =>
      isSameDay((m.timeProps as ShortTermTimeProps).expectedStartTime, date)
    );
  };

  const renderWeekView = () => {
    return (
      <div className="week-view">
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
                const isRescheduleTarget = reschedulePreview !== null && getDateKey(reschedulePreview.date) === getDateKey(date);
                return (
                  <div
                    key={getDateKey(date)}
                    data-date={formatDate(date)}
                    className={`day-column ${isToday(date) ? "today" : ""} ${isRescheduleTarget ? "drop-target" : ""}`}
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
                      {/* 30分钟分割线 */}
                      {HOURS.map((hour) => (
                        <div
                          key={`half-${hour}`}
                          className="half-hour-line"
                          style={{ top: `${hour * 60 + 30}px` }}
                        />
                      ))}
                      {dayTasks.map((mission) => (
                        <div
                          key={mission.id}
                          className={`task-block shortterm ${draggingCard?.mission.id === mission.id ? "dragging" : ""}`}
                          style={getTaskStyle(mission)}
                          onPointerDown={(e) => {
                            const cardEl = e.currentTarget as HTMLDivElement;
                            handlePointerDown(e, mission, cardEl);
                          }}
                          title={`${mission.title} (${(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟)`}
                        >
                          <GripVertical size={12} className="drag-handle" />
                          <span className="task-block-title">{mission.title}</span>
                          <span className="task-block-time">
                            {(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
                          </span>
                        </div>
                      ))}
                      {/* 重排预览 */}
                      {reschedulePreview && isRescheduleTarget && (
                        <div
                          className="drop-preview"
                          style={{ top: `${reschedulePreview.top}px` }}
                        >
                          <span>
                            {String(reschedulePreview.hour).padStart(2, "0")}:
                            {String(reschedulePreview.minute).padStart(2, "0")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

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
                        {formatDate((mission.timeProps as LongTermTimeProps).startDate)} 至{" "}
                        {formatDate((mission.timeProps as LongTermTimeProps).endDate)}
                      </div>
                    </div>
                    <div className="longterm-progress-container">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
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
          <button className="nav-btn schedule-btn" onClick={() => setShowSchedulePanel(true)}>
            <Clock size={16} />
            排程
          </button>
        </div>
      </div>

      <div className="timetable-content">{renderWeekView()}</div>

      <SchedulePanel isOpen={showSchedulePanel} onClose={() => setShowSchedulePanel(false)} />

      {/* 拖拽中的卡片克隆 */}
      {draggingCard && (
        <div
          className="dragging-card-clone"
          style={{
            position: "fixed",
            left: draggingCard.x - draggingCard.cardWidth / 2,
            top: draggingCard.y - draggingCard.cardHeight / 2,
            width: draggingCard.cardWidth,
            height: draggingCard.cardHeight,
            pointerEvents: "none",
            zIndex: 9999,
            opacity: 0.9,
          }}
        >
          <GripVertical size={12} className="drag-handle" />
          <span className="task-block-title">{draggingCard.mission.title}</span>
          <span className="task-block-time">
            {(draggingCard.mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
          </span>
        </div>
      )}
    </div>
  );
}