import { useState } from "react";
import { useMissionList, useMissionDispatch } from "../MissionList/MissionList";
import { Mission, ShortTermTimeProps } from "../../types";
import { Plus, Check, ChevronDown, ChevronUp, Clock, Edit3, Trash2 } from "lucide-react";
import { generateId, isScheduled } from "./utils";
import SubTaskItem from "./SubTaskItem";

export interface TaskCardProps {
  mission: Mission;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (mission: Mission) => void;
}

export default function TaskCard({ mission, onToggle, onDelete, onEdit }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();

  const subTasks = missions.filter((m: Mission) => m.parentId === mission.id);

  const handleAddSubTask = () => {
    const title = newSubtaskTitle.trim();
    if (!title) return;

    const newTask: Mission = {
      parentId: mission.id,
      class: mission.class,
      id: generateId(),
      title,
      description: null,
      createdDate: new Date(),
      type: "shortterm",
      timeProps: { dueDate: new Date(), expectedDuration: 30, startTimeSet: false } as ShortTermTimeProps,
      subTasks: [],
      completed: false,
      priority: 2,
    };

    dispatch({ type: "ADD", payload: newTask });
    setNewSubtaskTitle("");
  };

  return (
    <div className={`task-card ${mission.completed ? "completed" : ""}`}>
      <div className="task-header">
        <button
          className={`checkbox priority-${mission.priority}`}
          onClick={() => onToggle(mission.id)}
        >
          {mission.completed ? <Check size={18} /> : <div className="empty-check" />}
        </button>
        <span className="task-title" onClick={() => onEdit(mission)}>{mission.title}</span>
        {mission.type === "shortterm" && !isScheduled(mission) && (
          <span className="unscheduled-badge">
            <Clock size={14} />
          </span>
        )}
        <button className="edit-btn" onClick={() => onEdit(mission)}>
          <Edit3 size={16} />
        </button>
        <span className="expand-icon" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
        <button className="delete-btn" onClick={() => onDelete(mission.id)}>
          <Trash2 size={16} />
        </button>
      </div>

      {expanded && (
        <div className="task-body subtask-list">
          {subTasks.length > 0 ? (
            subTasks.map((sub) => (
              <SubTaskItem key={sub.id} task={sub} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
            ))
          ) : (
            <div className="empty-subtask">暂无子任务</div>
          )}
          <div className="add-subtask-form">
            <input
              type="text"
              placeholder="输入子任务..."
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddSubTask()}
            />
            <button onClick={handleAddSubTask}>
              <Plus size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}