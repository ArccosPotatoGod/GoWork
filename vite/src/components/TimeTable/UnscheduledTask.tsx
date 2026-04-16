import { Mission, ShortProps } from "../../model/types";
import { GripVertical } from "lucide-react";

interface UnscheduledTaskProps {
  mission: Mission;
  missions: Mission[];
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

export default function UnscheduledTask({ mission, missions, onPointerDown }: UnscheduledTaskProps) {
  const parent = mission.type === "shortterm" && (mission.timeProps as ShortProps).parentId
    ? missions.find((m) => m.id === (mission.timeProps as ShortProps).parentId)
    : null;

  return (
    <div
      className={`draggable-task ${mission.type === "shortterm" && (mission.timeProps as ShortProps).parentId ? "subtask" : ""}`}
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
          {(mission.timeProps as ShortProps).expectedDuration}分钟
        </span>
      </div>
    </div>
  );
}