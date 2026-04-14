import { Mission, ShortTermTimeProps, LongTermTimeProps } from "../../types";
import { formatDate } from "../../utils/date";

const formatFullDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
};

interface SevenDaysSectionProps {
  within7Days: Mission[];
  dueWithin7DaysAll: Mission[];
}

export default function SevenDaysSection({ within7Days, dueWithin7DaysAll }: SevenDaysSectionProps) {
  return (
    <div className="home-section seven-days-section">
      <h3>七日任务</h3>
      <div className="seven-days-grid">
        <div className="seven-days-column">
          <h4>预计七天内完成</h4>
          {within7Days.length === 0 ? (
            <div className="empty-text">暂无任务</div>
          ) : (
            within7Days.map((m) => (
              <div key={m.id} className="task-item">
                <span className="task-title">{m.title}</span>
                <span className="task-due">
                  {formatDate((m.timeProps as ShortTermTimeProps).expectedStartTime)}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="seven-days-column">
          <h4>七天内截止</h4>
          {dueWithin7DaysAll.length === 0 ? (
            <div className="empty-text">暂无任务</div>
          ) : (
            dueWithin7DaysAll.map((m) => (
              <div key={m.id} className="task-item">
                <span className="task-title">{m.title}</span>
                <span className="task-due">
                  {m.type === "longterm"
                    ? formatFullDate((m.timeProps as LongTermTimeProps).endDate)
                    : formatDate((m.timeProps as ShortTermTimeProps).dueDate)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}