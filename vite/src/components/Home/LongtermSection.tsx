import { Mission, LongTermTimeProps } from "../../types";
import { getLongtermProgress } from "../../utils/date";

const formatFullDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
};

interface LongtermSectionProps {
  longterm: Mission[];
}

export default function LongtermSection({ longterm }: LongtermSectionProps) {
  return (
    <div className="home-section longterm-section">
      <h3>长期任务进度</h3>
      <div className="longterm-list">
        {longterm.length === 0 ? (
          <div className="empty-text">暂无长期任务</div>
        ) : (
          longterm.slice(0, 5).map((m) => {
            const tp = m.timeProps as LongTermTimeProps;
            const progress = getLongtermProgress(tp.startDate, tp.endDate);
            return (
              <div key={m.id} className="longterm-item">
                <div className="longterm-header">
                  <span className="task-title">{m.title}</span>
                  <span className="progress-text">{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="longterm-dates">
                  截止 {formatFullDate(tp.endDate)}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}