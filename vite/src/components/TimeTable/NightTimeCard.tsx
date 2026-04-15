import { useState, useEffect, useRef } from "react";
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
  const startRef = useRef(nightStart);
  const endRef = useRef(nightEnd);

  // Sync local state when props change (after load from disk)
  useEffect(() => {
    setStart(nightStart);
    setEnd(nightEnd);
    startRef.current = nightStart;
    endRef.current = nightEnd;
  }, [nightStart, nightEnd]);

  // Keep refs in sync with state on every render
  useEffect(() => {
    startRef.current = start;
    endRef.current = end;
  });

  const handleStartChange = (val: number) => {
    setStart(val);
    onChange(val, endRef.current);
  };

  const handleEndChange = (val: number) => {
    setEnd(val);
    onChange(startRef.current, val);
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
      </div>
    </div>
  );
}