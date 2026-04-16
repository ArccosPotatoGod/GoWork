import { Mission, ShortProps } from "../../model/types";

interface TaskCardProps {
  mission: Mission;
  missions: Mission[];
  compact?: boolean;
  displayDuration?: number;
}

const formatShortDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

export default function TaskCard({ mission, missions, compact, displayDuration }: TaskCardProps) {
  const tp = mission.timeProps as ShortProps;
  const parent =
    mission.type === "shortterm" && tp.parentId
      ? missions.find((m) => m.id === tp.parentId)
      : null;
  const priorityClass = `priority-${mission.priority}`;
  const isSubtask = mission.type === "shortterm" && !!tp.parentId;
  const dueDateStr = mission.type === "shortterm" ? formatShortDate(tp.dueDate) : null;
  const duration = displayDuration ?? tp.expectedDuration ?? 30;

  return (
    <div className={`tt-card ${priorityClass} ${isSubtask ? "subtask" : ""} ${compact ? "compact" : ""} ${mission.completed ? "completed" : ""}`}>
      <div className="tt-card-body">
        {parent && !compact && <span className="tt-card-parent">{parent.title}</span>}
        <span className="tt-card-title">{mission.title}</span>
        {!compact && (
          <span className="tt-card-meta">
            {dueDateStr && <span className="tt-card-due-date">{dueDateStr}</span>}
            <span className="tt-card-duration" style={{ marginLeft: "auto" }}>{duration}分钟</span>
          </span>
        )}
      </div>
    </div>
  );
}
