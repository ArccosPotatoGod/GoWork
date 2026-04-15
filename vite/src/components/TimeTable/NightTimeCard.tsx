import { useState, useEffect, useRef } from "react";
import { Moon } from "lucide-react";
import "./NightTimeCard.css";
import Dropdown from "../utils/Dropdown";

interface NightTimeCardProps {
  nightStart: number;
  nightEnd: number;
  onChange: (start: number, end: number) => void;
}

const hourOptions = Array.from({ length: 25 }, (_, i) => ({
  value: i,
  label: String(i).padStart(2, "0"),
}));

export default function NightTimeCard({ nightStart, nightEnd, onChange }: NightTimeCardProps) {
  const [start, setStart] = useState(nightStart);
  const [end, setEnd] = useState(nightEnd);
  const startRef = useRef(nightStart);
  const endRef = useRef(nightEnd);

  useEffect(() => {
    setStart(nightStart);
    setEnd(nightEnd);
    startRef.current = nightStart;
    endRef.current = nightEnd;
  }, [nightStart, nightEnd]);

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

  return (
    <div className="night-time-card">
      <div className="night-time-header">
        <Moon size={16} />
        <span>黑夜时间</span>
      </div>
      <div className="night-time-body">
        <div className="night-time-selects">
          <Dropdown value={start} options={hourOptions} onChange={handleStartChange} style={{ minWidth: 64 }} />
          <span className="night-separator">—</span>
          <Dropdown value={end} options={hourOptions} onChange={handleEndChange} style={{ minWidth: 64 }} />
        </div>
      </div>
    </div>
  );
}