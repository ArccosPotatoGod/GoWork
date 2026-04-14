import { Mission, ShortTermTimeProps } from "../../types";
import { formatDate } from "../../utils/date";

interface OverdueSectionProps {
  overdue: Mission[];
}

export default function OverdueSection({ overdue }: OverdueSectionProps) {
  return (
    <div className="home-section overdue-section">
      <h3>逾期任务</h3>
      <div className="task-list">
        {overdue.length === 0 ? (
          <div className="empty-text">暂无逾期任务</div>
        ) : (
          overdue.slice(0, 5).map((m) => (
            <div key={m.id} className="task-item overdue">
              <span className="task-title">{m.title}</span>
              <span className="task-due">
                截止 {formatDate((m.timeProps as ShortTermTimeProps).dueDate)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}