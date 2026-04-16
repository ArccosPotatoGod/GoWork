import { Mission, ShortProps } from "../../model/types";

interface TodaySectionProps {
  todayShortterm: Mission[];
}

export default function TodaySection({ todayShortterm }: TodaySectionProps) {
  return (
    <div className="home-section today-section">
      <h3>今日任务</h3>
      <div className="task-list">
        {todayShortterm.length === 0 ? (
          <div className="empty-text">今日暂无任务</div>
        ) : (
          todayShortterm.map((m) => (
            <div key={m.id} className="task-item">
              <span className="task-title">{m.title}</span>
              <span className="task-duration">
                {(m.timeProps as ShortProps).expectedDuration}分钟
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}