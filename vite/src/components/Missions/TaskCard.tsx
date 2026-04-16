import { useState } from "react";
import { useMissionList, useMissionDispatch } from "../../model/mission/context";
import { Mission, ShortProps, LongProps } from "../../model/types";
import { Plus, Check, ChevronDown, ChevronUp, Clock, Edit3, Trash2 } from "lucide-react";
import { generateId, isScheduled } from "./utils";
import SubTaskItem from "./SubTaskItem";
import ConfirmDialog from "../ConfirmDialog";

export interface TaskCardProps {
  mission: Mission;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (mission: Mission) => void;
}

export default function TaskCard({ mission, onToggle, onDelete, onEdit }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [showDateWarning, setShowDateWarning] = useState(false);
  const [pendingSubtask, setPendingSubtask] = useState<Mission | null>(null);
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();

  const subTasks = missions.filter((m: Mission) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === mission.id);

  const handleAddSubTask = () => {
    const title = newSubtaskTitle.trim();
    if (!title) return;

    const newTask: Mission = {
      categoryId: mission.categoryId,
      id: generateId(),
      title,
      description: null,
      createdDate: new Date(),
      type: "shortterm",
      timeProps: { parentId: mission.id, dueDate: new Date(), expectedDuration: 30, startTimeSet: false } as ShortProps,
      completed: false,
      priority: 2,
    };

    // If parent is longterm, check if subtask's dueDate exceeds parent's endDate
    if (mission.type === "longterm") {
      const parentEndDate = (mission.timeProps as LongProps).endDate;
      if ((newTask.timeProps as ShortProps).dueDate > parentEndDate) {
        setPendingSubtask(newTask);
        setShowDateWarning(true);
        return;
      }
    }

    dispatch({ type: "ADD", payload: newTask });

    // If parent is shortterm, convert it to longterm
    if (mission.type === "shortterm") {
      // Set startDate to now, endDate to end of current day (23:59)
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 0, 0);

      dispatch({
        type: "UPDATE",
        payload: {
          ...mission,
          type: "longterm",
          timeProps: {
            startDate: now,
            endDate: endOfDay,
            subTasks: [newTask.id],
          },
        },
      });
    } else {
      // Add to existing longterm's subTasks
      const tp = mission.timeProps as LongProps;
      dispatch({
        type: "UPDATE",
        payload: {
          ...mission,
          timeProps: {
            ...tp,
            subTasks: [...tp.subTasks, newTask.id],
          },
        },
      });
    }

    setNewSubtaskTitle("");
  };

  const handleDateWarningConfirm = () => {
    if (pendingSubtask) {
      // Extend parent's end date to subtask's due date
      const parentTp = mission.timeProps as LongProps;
      dispatch({
        type: "UPDATE",
        payload: {
          ...mission,
          timeProps: {
            ...parentTp,
            endDate: (pendingSubtask.timeProps as ShortProps).dueDate,
          },
        },
      });

      // Add the subtask
      dispatch({ type: "ADD", payload: pendingSubtask });

      // Update parent's subTasks
      const tp = mission.timeProps as LongProps;
      dispatch({
        type: "UPDATE",
        payload: {
          ...mission,
          timeProps: {
            ...tp,
            subTasks: [...tp.subTasks, pendingSubtask.id],
          },
        },
      });
    }
    setShowDateWarning(false);
    setPendingSubtask(null);
    setNewSubtaskTitle("");
  };

  const handleDateWarningCancel = () => {
    setShowDateWarning(false);
    setPendingSubtask(null);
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

      <ConfirmDialog
        isOpen={showDateWarning}
        title="截止日期超出父任务范围"
        message={`该任务的截止日期晚于父任务的结束日期。是否需要将父任务的结束日期延长至该截止日期？`}
        confirmText="是"
        cancelText="否"
        onConfirm={handleDateWarningConfirm}
        onCancel={handleDateWarningCancel}
      />
    </div>
  );
}