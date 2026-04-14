import { getDayName, isToday } from "./utils";

interface DayHeaderProps {
  weekDates: Date[];
}

export default function DayHeader({ weekDates }: DayHeaderProps) {
  return (
    <div className="days-header-row">
      <div className="time-axis-spacer" />
      {weekDates.map((date) => (
        <div key={date.toISOString()} className="day-header">
          <span className="day-name">{getDayName(date)}</span>
          <span className={`day-number ${isToday(date) ? "today" : ""}`}>
            {date.getDate()}
          </span>
        </div>
      ))}
    </div>
  );
}