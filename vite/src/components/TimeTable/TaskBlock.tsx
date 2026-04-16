import { Mission, ShortProps } from "../../model/types";
import { HOUR_HEIGHT } from "./utils";

interface TaskBlockProps {
  mission: Mission;
  missions: Mission[];
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
  startHour?: number;
  startMinute?: number;
  duration?: number;
}

const MIN_FULL_HEIGHT = 35;
const PX_PER_MINUTE = HOUR_HEIGHT / 60;

export default function TaskBlock({ mission, missions, isDragging, onPointerDown, startHour, startMinute, duration: customDuration }: TaskBlockProps) {
  const tp = mission.timeProps as ShortProps;
  const duration = customDuration ?? tp.expectedDuration ?? 30;
  const actualStartHour = startHour ?? (tp.expectedStartTime ? new Date(tp.expectedStartTime).getHours() : 0);
  const actualStartMinute = startMinute ?? (tp.expectedStartTime ? new Date(tp.expectedStartTime).getMinutes() : 0);

  const pixelHeight = Math.max(duration * PX_PER_MINUTE, 20);
  const isCompact = pixelHeight < MIN_FULL_HEIGHT;

  const top = (actualStartHour * 60 + actualStartMinute) * PX_PER_MINUTE;
  const height = Math.max(duration * PX_PER_MINUTE, 20);

  const parent = mission.type === "shortterm" && (mission.timeProps as ShortProps).parentId
    ? missions.find((m) => m.id === (mission.timeProps as ShortProps).parentId)
    : null;
  const priorityClass = `priority-${mission.priority}`;

  return (
    <div
      className={`task-block ${priorityClass} ${mission.type === "shortterm" && (mission.timeProps as ShortProps).parentId ? "subtask" : ""} ${isDragging ? "dragging" : ""} ${isCompact ? "compact" : ""}`}
      style={{ top: `${top}px`, height: `${height}px` }}
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
      title={`${mission.title} (${duration}分钟)`}
    >
      {parent && <span className="task-block-parent">{parent.title}</span>}
      <span className="task-block-title">{mission.title}</span>
      <span className="task-block-time">
        {duration}分钟
      </span>
    </div>
  );
}