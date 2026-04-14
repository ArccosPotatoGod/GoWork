import { HOURS, HOUR_HEIGHT } from "./utils";

export default function TimeAxis() {
  return (
    <div className="time-axis">
      {HOURS.map((hour) => (
        <div
          key={hour}
          className="time-label"
          style={{ top: `${hour * HOUR_HEIGHT - 10}px` }}
        >
          {hour === 0 ? "" : `${hour}:00`}
        </div>
      ))}
    </div>
  );
}