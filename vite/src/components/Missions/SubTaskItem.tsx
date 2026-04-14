import { Mission } from "../../types";
import { Check, Edit3 } from "lucide-react";

interface SubTaskItemProps {
  task: Mission;
  onToggle: (id: string) => void;
  onEdit: (mission: Mission) => void;
}

export default function SubTaskItem({ task, onToggle, onEdit }: SubTaskItemProps) {
  return (
    <div className="subtask-item">
      <button className="checkbox" onClick={() => onToggle(task.id)}>
        {task.completed ? <Check size={16} /> : <div className="empty-check" />}
      </button>
      <span className="subtask-title" onClick={() => onEdit(task)}>{task.title}</span>
      <button className="edit-btn" onClick={() => onEdit(task)}>
        <Edit3 size={14} />
      </button>
    </div>
  );
}