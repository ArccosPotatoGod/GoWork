import { Mission } from "../../model/types";
import { Check, Edit3, Trash2 } from "lucide-react";

interface SubTaskItemProps {
  task: Mission;
  onToggle: (id: string) => void;
  onEdit: (mission: Mission) => void;
  onDelete: (id: string) => void;
}

export default function SubTaskItem({ task, onToggle, onEdit, onDelete }: SubTaskItemProps) {
  return (
    <div className="subtask-item">
      <button className={`checkbox priority-${task.priority}`} onClick={() => onToggle(task.id)}>
        {task.completed ? <Check size={16} /> : <div className="empty-check" />}
      </button>
      <span className="subtask-title" onClick={() => onEdit(task)}>{task.title}</span>
      <button className="edit-btn" onClick={() => onEdit(task)}>
        <Edit3 size={14} />
      </button>
      <button className="delete-btn" onClick={() => onDelete(task.id)}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}