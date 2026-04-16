import { Mission } from "../../model/types";
import TaskCard from "./TaskCard";

interface UnscheduledTaskProps {
  mission: Mission;
  missions: Mission[];
  onPointerDown: (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => void;
}

export default function UnscheduledTask({ mission, missions, onPointerDown }: UnscheduledTaskProps) {
  return (
    <div
      className="draggable-task"
      onPointerDown={(e) => {
        const cardEl = e.currentTarget as HTMLDivElement;
        onPointerDown(e, mission, cardEl);
      }}
    >
      <TaskCard mission={mission} missions={missions} />
    </div>
  );
}