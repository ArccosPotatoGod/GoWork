import { useState, useEffect } from "react";
import { Moon } from "lucide-react";
import "./NightTimeCard.css";

interface NightTimeCardProps {
  nightStart: number;
  nightEnd: number;
  onChange: (start: number, end: number) => void;
}

export default function NightTimeCard({ nightStart, nightEnd, onChange }: NightTimeCardProps) {
  const [start, setStart] = useState(nightStart);
  const [end, setEnd] = useState(nightEnd);
  const [error, setError] = useState("");

  useEffect(() => {
    setStart(nightStart);
    setEnd(nightEnd);
  }, [nightStart, nightEnd]);

  const handleStartChange = (val: number) => {
    if (val > end) {
      setError("起始时间不能大于结束时间");
      return;
    }
    setStart(val);
    setError("");
    onChange(val, end);
  };

  const handleEndChange = (val: number) => {
    if (val < start) {
      setError("结束时间不能小于起始时间");
      return;
    }
    setEnd(val);
    setError("");
    onChange(start, val);
  };

  const hourOptions = Array.from({ length: 25 }, (_, i) => i);

  return (
    <div className="night-time-card">
      <div className="night-time-header">
        <Moon size={16} />
        <span>黑夜时间</span>
      </div>
      <div className="night-time-body">
        <div className="night-time-selects">
          <select
            value={start}
            onChange={(e) => handleStartChange(Number(e.target.value))}
            className="night-select"
          >
            {hourOptions.map((h) => (
              <option key={h} value={h}>{String(h).padStart(2, "0")}</option>
            ))}
          </select>
          <span className="night-separator">—</span>
          <select
            value={end}
            onChange={(e) => handleEndChange(Number(e.target.value))}
            className="night-select"
          >
            {hourOptions.map((h) => (
              <option key={h} value={h}>{String(h).padStart(2, "0")}</option>
            ))}
          </select>
        </div>
        {error && <div className="night-time-error">{error}</div>}
      </div>
    </div>
  );
}