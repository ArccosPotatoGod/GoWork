import { useState, useRef } from "react";
import { useMissionDispatch, useMissionList } from "../MissionList/MissionList";
import { Mission, Priority, ShortProps, LongProps, RepeatingProps } from "../../types";
import { X } from "lucide-react";
import { formatDateTime, parseDate } from "./utils";
import ConfirmDialog from "../ConfirmDialog";
import Dropdown from "../utils/Dropdown";

interface TaskDetailPanelProps {
  mission: Mission;
  onClose: () => void;
}

export default function TaskDetailPanel({ mission, onClose }: TaskDetailPanelProps) {
  const { dispatch } = useMissionDispatch();
  const { missions } = useMissionList();
  const [form, setForm] = useState({
    title: mission.title,
    categoryId: mission.categoryId,
    type: mission.type,
    priority: mission.priority,
    dueDate: mission.type === "shortterm" ? formatDateTime((mission.timeProps as ShortProps).dueDate) : "",
    expectedDuration: mission.type === "shortterm" ? (mission.timeProps as ShortProps).expectedDuration : 60,
    startDate: mission.type === "longterm" ? formatDateTime((mission.timeProps as LongProps).startDate) : "",
    endDate: mission.type === "longterm" ? formatDateTime((mission.timeProps as LongProps).endDate) : "",
    repeatInterval: mission.type === "repeating" ? (mission.timeProps as RepeatingProps).repeatInterval : "weekly",
    nextDueDate: mission.type === "repeating" ? formatDateTime((mission.timeProps as RepeatingProps).nextDueDate) : "",
  });
  const [showDateWarning, setShowDateWarning] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<{
    mission: Mission;
    newTimeProps: ShortProps | LongProps | RepeatingProps;
    parentId: string | null;
    parentEndDate: Date;
  } | null>(null);

  // Check if this is a subtask (shortterm with a parent) - type cannot be changed
  const isSubtask = mission.type === "shortterm" && (mission.timeProps as ShortProps).parentId !== null;
  const hasSubtasks = mission.type === "longterm" && (mission.timeProps as LongProps).subTasks.length > 0;

  const typeLocked = isSubtask || hasSubtasks;
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(false);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (pointerDownRef.current) {
      const dx = e.clientX - pointerDownRef.current.x;
      const dy = e.clientY - pointerDownRef.current.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        setIsDragging(true);
      }
    }
  };

  const handlePointerUp = () => {
    pointerDownRef.current = null;
  };

  const handleOverlayClick = () => {
    if (!isDragging) {
      onClose();
    }
  };

  const updateField = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const now = new Date();
    let timeProps: ShortProps | LongProps | RepeatingProps;

    if (form.type === "shortterm") {
      timeProps = {
        parentId: (mission.timeProps as ShortProps).parentId || null,
        dueDate: parseDate(form.dueDate) || now,
        expectedDuration: parseInt(String(form.expectedDuration), 10),
        startTimeSet: (mission.timeProps as ShortProps).startTimeSet || false,
        expectedStartTime: (mission.timeProps as ShortProps).expectedStartTime,
      } as ShortProps;

      // Check if this shortterm has a longterm parent and if dueDate exceeds parent's endDate
      const parentId = (mission.timeProps as ShortProps).parentId;
      if (parentId) {
        const parent = missions.find((m) => m.id === parentId);
        if (parent && parent.type === "longterm") {
          const parentEndDate = (parent.timeProps as LongProps).endDate;
          const newDueDate = parseDate(form.dueDate) || now;
          if (newDueDate > parentEndDate) {
            setPendingUpdate({
              mission: {
                ...mission,
                title: form.title,
                categoryId: form.categoryId,
                type: form.type as Mission["type"],
                priority: form.priority as Priority,
                timeProps,
              },
              newTimeProps: timeProps,
              parentId,
              parentEndDate,
            });
            setShowDateWarning(true);
            return;
          }
        }
      }
    } else if (form.type === "longterm") {
      timeProps = {
        startDate: parseDate(form.startDate) || now,
        endDate: parseDate(form.endDate) || now,
        subTasks: [],
      } as LongProps;
    } else {
      timeProps = {
        repeatInterval: form.repeatInterval as "daily" | "weekly" | "monthly",
        nextDueDate: parseDate(form.nextDueDate) || now,
      } as RepeatingProps;
    }

    dispatch({
      type: "UPDATE",
      payload: {
        ...mission,
        title: form.title,
        categoryId: form.categoryId,
        type: form.type as Mission["type"],
        priority: form.priority as Priority,
        timeProps,
      },
    });
    onClose();
  };

  const handleDateWarningConfirm = () => {
    if (pendingUpdate) {
      // Extend parent's end date to match the child's due date
      const parent = missions.find((m) => m.id === pendingUpdate.parentId);
      if (parent) {
        const parentTp = parent.timeProps as LongProps;
        const newDueDate = (pendingUpdate.newTimeProps as ShortProps).dueDate;
        dispatch({
          type: "UPDATE",
          payload: {
            ...parent,
            timeProps: {
              ...parentTp,
              endDate: newDueDate,
            },
          },
        });
      }

      // Now save the subtask
      dispatch({
        type: "UPDATE",
        payload: pendingUpdate.mission,
      });
      onClose();
    }
    setShowDateWarning(false);
    setPendingUpdate(null);
  };

  const handleDateWarningCancel = () => {
    setShowDateWarning(false);
    setPendingUpdate(null);
  };

  return (
    <div className="detail-panel-overlay" onClick={handleOverlayClick}>
      <div
        className="detail-panel"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="detail-header">
          <h3>任务详情</h3>
          <button className="close-btn" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>
        <div className="detail-body">
          <div className="form-group">
            <label>标题</label>
            <input value={form.title} onChange={(e) => updateField("title", e.target.value)} />
          </div>
          <div className="form-group">
            <label>类型 {typeLocked && "(已锁定)"}</label>
            <Dropdown
              value={form.type}
              options={[
                { value: "shortterm", label: "短期任务" },
                { value: "longterm", label: "长期任务" },
                { value: "repeating", label: "重复任务" },
              ]}
              onChange={(val) => updateField("type", val)}
              disabled={typeLocked}
            />
          </div>
          <div className="form-group">
            <label>优先级</label>
            <Dropdown
              value={form.priority}
              options={[
                { value: 1, label: "重要且紧急", bgColor: "var(--color-priority-1-light)", color: "var(--color-priority-1-text)" },
                { value: 2, label: "重要但不紧急", bgColor: "var(--color-priority-2-light)", color: "var(--color-priority-2-text)" },
                { value: 3, label: "紧急但不重要", bgColor: "var(--color-priority-3-light)", color: "var(--color-priority-3-text)" },
                { value: 4, label: "不重要不紧急", bgColor: "var(--color-priority-4-light)", color: "var(--color-priority-4-text)" },
              ]}
              onChange={(val) => updateField("priority", val)}
            />
          </div>

          {form.type === "shortterm" && (
            <>
              <div className="form-group">
                <label>截止日期</label>
                <input type="datetime-local" value={form.dueDate} onChange={(e) => updateField("dueDate", e.target.value)} />
              </div>
              <div className="form-group">
                <label>预计耗时（分钟）</label>
                <input
                  type="number"
                  value={form.expectedDuration}
                  onChange={(e) => updateField("expectedDuration", parseInt(e.target.value, 10))}
                  min="1"
                />
              </div>
            </>
          )}

          {form.type === "longterm" && (
            <>
              <div className="form-group">
                <label>开始日期</label>
                <input type="datetime-local" value={form.startDate} onChange={(e) => updateField("startDate", e.target.value)} />
              </div>
              <div className="form-group">
                <label>结束日期</label>
                <input type="datetime-local" value={form.endDate} onChange={(e) => updateField("endDate", e.target.value)} />
              </div>
            </>
          )}

          {form.type === "repeating" && (
            <>
              <div className="form-group">
                <label>重复间隔</label>
                <Dropdown
                  value={form.repeatInterval}
                  options={[
                    { value: "daily", label: "每天" },
                    { value: "weekly", label: "每周" },
                    { value: "monthly", label: "每月" },
                  ]}
                  onChange={(val) => updateField("repeatInterval", val)}
                />
              </div>
              <div className="form-group">
                <label>下次执行</label>
                <input type="datetime-local" value={form.nextDueDate} onChange={(e) => updateField("nextDueDate", e.target.value)} />
              </div>
            </>
          )}
        </div>
        <div className="detail-footer">
          <button className="cancel-btn" onClick={onClose}>取消</button>
          <button className="submit-btn" onClick={handleSave}>保存</button>
        </div>
      </div>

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