import { Mission, ShortTermTimeProps } from "../../types";
import { GripVertical } from "lucide-react";

interface UnscheduledTaskProps {
  mission: Mission;
  missions: Mission[];
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

export default function UnscheduledTask({ mission, missions, onPointerDown }: UnscheduledTaskProps) {
  const parent = mission.parentId ? missions.find((m) => m.id === mission.parentId) : null;

  return (
    <div
      className={`draggable-task ${mission.parentId ? "subtask" : ""}`}
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
    >
      <GripVertical size={14} className="drag-handle" />
      <div className="task-info">
        {parent && <span className="task-parent-name">{parent.title}</span>}
        <span className="task-name">{mission.title}</span>
        <span className="task-duration">
          {(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
        </span>
      </div>
    </div>
  );
}