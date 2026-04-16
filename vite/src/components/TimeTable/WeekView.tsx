import { Mission } from "../../model/types";
import { Clock } from "lucide-react";
import { getWeekDates, getDateKey, getTaskForDay } from "./utils";
import UnscheduledTask from "./UnscheduledTask";
import LongtermCard from "./LongtermCard";
import TimeAxis from "./TimeAxis";
import DayColumn from "./DayColumn";
import DayHeader from "./DayHeader";
import NightTimeCard from "./NightTimeCard";
import NightOverlay from "./NightOverlay";
import { useConfig } from "../../model/config/context";

interface DropPreviewData {
  date: Date;
  hour: number;
  minute: number;
  top: number;
  cardHeight: number;
}

interface WeekViewProps {
  missions: Mission[];
  currentDate: Date;
  shorttermMissions: Mission[];
  longtermMissions: Mission[];
  unscheduledTasks: Mission[];
  reschedulePreview: DropPreviewData | null;
  draggingCard: { mission: Mission; cardEl: HTMLDivElement; x: number; y: number; cardWidth: number; cardHeight: number } | null;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onTimelineScroll: () => void;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
  isOverUnscheduled: boolean;
}

export default function WeekView({
  missions,
  currentDate,
  shorttermMissions,
  longtermMissions,
  unscheduledTasks,
  reschedulePreview,
  draggingCard,
  scrollContainerRef,
  onTimelineScroll,
  onPointerDown,
  isOverUnscheduled,
}: WeekViewProps) {
  const { config, updateConfig } = useConfig();
  const { nightStart, nightEnd } = config;
  const weekDates = getWeekDates(currentDate);

  const getTasksForDay = (date: Date) => {
    const segments: { mission: Mission; startHour: number; startMinute: number; duration: number }[] = [];
    shorttermMissions.forEach((m) => {
      const segment = getTaskForDay(m, date);
      if (segment) {
        segments.push(segment);
      }
    });
    return segments;
  };

  return (
    <div className="week-view">
      {/* 左侧：未排任务列表和长期任务 */}
      <div className="left-sidebar">
        <NightTimeCard
          nightStart={nightStart}
          nightEnd={nightEnd}
          onChange={(start, end) => updateConfig({ nightStart: start, nightEnd: end })}
        />
        <div className={`unscheduled-list ${isOverUnscheduled ? "drop-target" : ""}`}>
          <div className="list-header">
            <Clock size={16} />
            <span>待排任务</span>
            <span className="count">{unscheduledTasks.length}</span>
          </div>
          <div className="list-body">
            {unscheduledTasks.length === 0 ? (
              <div className="empty">暂无待排任务</div>
            ) : (
              unscheduledTasks.map((m) => (
                <UnscheduledTask key={m.id} mission={m} missions={missions} onPointerDown={onPointerDown} />
              ))
            )}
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
              longtermMissions.map((mission) => (
                <LongtermCard key={mission.id} mission={mission} missions={missions} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* 右侧：时间轴 */}
      <div className="timeline-section">
        <div className="section-header">
          <h3>短期任务</h3>
          <span className="task-count">{shorttermMissions.length} 个任务</span>
        </div>
        <div className="timeline-container">
          <DayHeader weekDates={weekDates} />
          <div
            className="days-timeline-row"
            ref={scrollContainerRef}
            onScroll={onTimelineScroll}
          >
            <TimeAxis />
            <div className="days-columns">
              <NightOverlay nightStart={nightStart} nightEnd={nightEnd} />
              {weekDates.map((date) => (
                <DayColumn
                  key={getDateKey(date)}
                  date={date}
                  tasks={getTasksForDay(date)}
                  missions={missions}
                  draggingMissionId={draggingCard?.mission.id ?? null}
                  reschedulePreview={reschedulePreview}
                  scrollContainerRef={scrollContainerRef}
                  onPointerDown={onPointerDown}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}