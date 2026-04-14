import { Mission, ShortTermTimeProps } from "../../types";
import { getTaskStyle, HOUR_HEIGHT } from "./utils";

interface TaskBlockProps {
  mission: Mission;
  missions: Mission[];
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

const MIN_FULL_HEIGHT = 35;
const PX_PER_MINUTE = HOUR_HEIGHT / 60;

export default function TaskBlock({ mission, missions, isDragging, onPointerDown }: TaskBlockProps) {
  const tp = mission.timeProps as ShortTermTimeProps;
  const duration = tp.expectedDuration || 30;
  const pixelHeight = Math.max(duration * PX_PER_MINUTE, 20);
  const showFullInfo = pixelHeight >= MIN_FULL_HEIGHT;

  const parent = mission.parentId ? missions.find((m) => m.id === mission.parentId) : null;

  return (
    <div
      className={`task-block shortterm ${mission.parentId ? "subtask" : ""} ${isDragging ? "dragging" : ""} ${!showFullInfo ? "compact" : ""}`}
      style={getTaskStyle(mission)}
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
      title={`${mission.title} (${duration}分钟)`}
    >
      {showFullInfo && parent && <span className="task-block-parent">{parent.title}</span>}
      <span className="task-block-title">{mission.title}</span>
      {showFullInfo && (
        <span className="task-block-time">
          {duration}分钟
        </span>
      )}
    </div>
  );
}