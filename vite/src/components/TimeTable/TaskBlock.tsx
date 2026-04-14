import { Mission, ShortTermTimeProps } from "../../types";
import { getTaskStyle } from "./utils";

interface TaskBlockProps {
  mission: Mission;
  missions: Mission[];
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

export default function TaskBlock({ mission, missions, isDragging, onPointerDown }: TaskBlockProps) {
  const parent = mission.parentId ? missions.find((m) => m.id === mission.parentId) : null;

  return (
    <div
      className={`task-block shortterm ${mission.parentId ? "subtask" : ""} ${isDragging ? "dragging" : ""}`}
      style={getTaskStyle(mission)}
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
      title={`${mission.title} (${(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟)`}
    >
      {parent && <span className="task-block-parent">{parent.title}</span>}
      <span className="task-block-title">{mission.title}</span>
      <span className="task-block-time">
        {(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
      </span>
    </div>
  );
}