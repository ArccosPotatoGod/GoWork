import { Mission, ShortTermTimeProps } from "../../types";

interface DraggableCardCloneProps {
  mission: Mission;
  missions: Mission[];
  x: number;
  y: number;
  cardWidth: number;
  cardHeight: number;
}

export default function DraggableCardClone({
  mission,
  missions,
  x,
  y,
  cardWidth,
  cardHeight,
}: DraggableCardCloneProps) {
  const parent = mission.parentId ? missions.find((m) => m.id === mission.parentId) : null;
  const priorityClass = `priority-${mission.priority}`;

  return (
    <div
      className={`dragging-card-clone ${priorityClass} ${mission.parentId ? "subtask" : ""}`}
      style={{
        position: "fixed",
        left: x - cardWidth / 2,
        top: y - cardHeight / 2,
        width: cardWidth,
        height: cardHeight,
        pointerEvents: "none",
        zIndex: 9999,
        opacity: 0.9,
      }}
    >
      {parent && <span className="task-block-parent">{parent.title}</span>}
      <span className="task-block-title">{mission.title}</span>
      <span className="task-block-time">
        {(mission.timeProps as ShortTermTimeProps).expectedDuration}分钟
      </span>
    </div>
  );
}