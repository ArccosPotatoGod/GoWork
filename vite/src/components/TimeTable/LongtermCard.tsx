import { Mission, LongProps, ShortProps } from "../../model/types";
import { formatDate, getLongtermProgress } from "./utils";

interface LongtermCardProps {
  mission: Mission;
  missions: Mission[];
}

export default function LongtermCard({ mission, missions }: LongtermCardProps) {
  const tp = mission.timeProps as LongProps;

  // Get subtasks for this longterm
  const subtasks = missions.filter(
    (m) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === mission.id
  );

  // Calculate progress based on subtasks if any, otherwise use time-based progress
  let progress: number;
  let progressText: string;

  if (subtasks.length > 0) {
    const completedCount = subtasks.filter((s) => s.completed).length;
    progress = Math.round((completedCount / subtasks.length) * 100);
    progressText = `${completedCount}/${subtasks.length}`;
  } else {
    progress = getLongtermProgress(tp.startDate, tp.endDate);
    progressText = `${progress}%`;
  }

  return (
    <div className="longterm-card">
      <div className="longterm-info">
        <div className="longterm-title">{mission.title}</div>
        <div className="longterm-dates">
          {formatDate((mission.timeProps as LongProps).startDate)} 至{" "}
          {formatDate((mission.timeProps as LongProps).endDate)}
        </div>
      </div>
      <div className="longterm-progress-container">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">{progressText}</span>
      </div>
    </div>
  );
}