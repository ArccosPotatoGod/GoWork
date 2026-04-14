import { Mission, LongTermTimeProps } from "../../types";
import { formatDate, getLongtermProgress } from "./utils";

interface LongtermCardProps {
  mission: Mission;
}

export default function LongtermCard({ mission }: LongtermCardProps) {
  const tp = mission.timeProps as LongTermTimeProps;
  const progress = getLongtermProgress(tp.startDate, tp.endDate);

  return (
    <div className="longterm-card">
      <div className="longterm-info">
        <div className="longterm-title">{mission.title}</div>
        <div className="longterm-dates">
          {formatDate((mission.timeProps as LongTermTimeProps).startDate)} 至{" "}
          {formatDate((mission.timeProps as LongTermTimeProps).endDate)}
        </div>
      </div>
      <div className="longterm-progress-container">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">{progress}%</span>
      </div>
    </div>
  );
}