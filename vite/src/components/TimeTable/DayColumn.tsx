import { Mission } from "../../types";
import { HOURS, formatDate, getDateKey, isToday } from "./utils";
import TaskBlock from "./TaskBlock";
import NowLine from "./NowLine";

interface DropPreviewData {
  date: Date;
  hour: number;
  minute: number;
  top: number;
  cardHeight: number;
}

interface DayColumnProps {
  date: Date;
  tasks: Mission[];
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
        {tasks.map((mission) => (
          <TaskBlock
            key={mission.id}
            mission={mission}
            missions={missions}
            isDragging={draggingMissionId === mission.id}
            onPointerDown={onPointerDown}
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
        {isToday(date) && <NowLine scrollContainerRef={scrollContainerRef} />}
      </div>
    </div>
  );
}