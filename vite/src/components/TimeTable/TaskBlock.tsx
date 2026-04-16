import { useState, useRef } from "react";
import { Mission, ShortProps } from "../../model/types";
import { HOUR_HEIGHT } from "./utils";
import TaskCard from "./TaskCard";

interface TaskBlockProps {
  mission: Mission;
  missions: Mission[];
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
  startHour?: number;
  startMinute?: number;
  duration?: number;
}

const MIN_FULL_HEIGHT = 35;
const PX_PER_MINUTE = HOUR_HEIGHT / 60;
const EXPAND_HEIGHT = 60;

export default function TaskBlock({ mission, missions, isDragging, onPointerDown, startHour, startMinute, duration: customDuration }: TaskBlockProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const tp = mission.timeProps as ShortProps;
  const duration = customDuration ?? tp.expectedDuration ?? 30;
  const actualStartHour = startHour ?? (tp.expectedStartTime ? new Date(tp.expectedStartTime).getHours() : 0);
  const actualStartMinute = startMinute ?? (tp.expectedStartTime ? new Date(tp.expectedStartTime).getMinutes() : 0);

  const pixelHeight = Math.max(duration * PX_PER_MINUTE, 20);
  const isCompact = pixelHeight < MIN_FULL_HEIGHT;

  const top = (actualStartHour * 60 + actualStartMinute) * PX_PER_MINUTE;
  const height = Math.max(duration * PX_PER_MINUTE, 20);

  // When compact and hovered, expand to show full content
  const isExpanded = isCompact && isHovered;
  const displayHeight = isExpanded ? EXPAND_HEIGHT : height;

  return (
    <div
      ref={cardRef}
      className={`task-block ${isDragging ? "dragging" : ""}`}
      style={{ top: `${top}px`, height: `${displayHeight}px`, zIndex: isExpanded ? 10 : 1 }}
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title={`${mission.title} (${duration}分钟)`}
    >
      <TaskCard mission={mission} missions={missions} compact={isCompact && !isHovered} />
    </div>
  );
}