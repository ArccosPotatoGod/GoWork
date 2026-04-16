import { Mission, LongProps, ShortProps } from "../../model/types";
import { useMissionList } from "../../model/mission/context";
import { getLongtermProgress } from "../../model/utils/date";

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

interface LongtermSectionProps {
  longterm: Mission[];
}

export default function LongtermSection({ longterm }: LongtermSectionProps) {
  const { missions } = useMissionList();

  return (
    <div className="home-section longterm-section">
      <h3>长期任务进度</h3>
      <div className="longterm-list">
        {longterm.length === 0 ? (
          <div className="empty-text">暂无长期任务</div>
        ) : (
          longterm.slice(0, 5).map((m) => {
            const tp = m.timeProps as LongProps;

            // Get subtasks for this longterm
            const subtasks = missions.filter(
              (s) => s.type === "shortterm" && (s.timeProps as ShortProps).parentId === m.id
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
              <div key={m.id} className="longterm-card">
                <div className="longterm-info">
                  <div className="longterm-title">{m.title}</div>
                  <div className="longterm-dates">
                    {formatDate(tp.startDate)} 至 {formatDate(tp.endDate)}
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
          })
        )}
      </div>
    </div>
  );
}