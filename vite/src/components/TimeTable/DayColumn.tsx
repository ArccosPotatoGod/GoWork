import { Mission } from "../../model/types";
import { HOURS, formatDate, getDateKey, isToday } from "./utils";
import TaskBlock from "./TaskBlock";
import NowLine from "./NowLine";

interface TaskSegment {
  mission: Mission;
  startHour: number;
  startMinute: number;
  duration: number;
}

interface DropPreviewData {
  date: Date;
  hour: number;
  minute: number;
  top: number;
  cardHeight: number;
}

interface DayColumnProps {
  date: Date;
  tasks: TaskSegment[];
  missions: Mission[];
  draggingMissionId: string | null;
  reschedulePreview: DropPreviewData | null;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

export default function DayColumn({
  date,
  tasks,
  missions,
  draggingMissionId,
  reschedulePreview,
  scrollContainerRef,
  onPointerDown,
}: DayColumnProps) {
  const isRescheduleTarget =
    reschedulePreview !== null && getDateKey(reschedulePreview.date) === getDateKey(date);

  return (
    <div
      data-date={formatDate(date)}
      className={`day-column ${isToday(date) ? "today" : ""} ${isRescheduleTarget ? "drop-target" : ""}`}
    >
      <div className="day-timeline">
        {HOURS.map((hour) => (
          <div key={hour} className="hour-cell" />
        ))}
        {tasks.map((segment) => (
          <TaskBlock
            key={`${segment.mission.id}-${segment.startHour}`}
            mission={segment.mission}
            missions={missions}
            isDragging={draggingMissionId === segment.mission.id}
            onPointerDown={onPointerDown}
            startHour={segment.startHour}
            startMinute={segment.startMinute}
            duration={segment.duration}
          />
        ))}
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
        {isToday(date) && <NowLine containerRef={scrollContainerRef} />}
      </div>
    </div>
  );
}