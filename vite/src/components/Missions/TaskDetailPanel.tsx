import { useState, useRef } from "react";
import { useMissionDispatch, useMissionList } from "../../model/mission/context";
import { useCategoryList } from "../../model/category/context";
import { Mission, Priority, ShortProps, LongProps } from "../../model/types";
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
  const { categories } = useCategoryList();
  const [form, setForm] = useState({
    title: mission.title,
    categoryId: mission.categoryId,
    type: mission.type,
    priority: mission.priority,
    dueDate: mission.type === "shortterm" ? formatDateTime((mission.timeProps as ShortProps).dueDate) : "",
    expectedDuration: mission.type === "shortterm" ? (mission.timeProps as ShortProps).expectedDuration : 60,
    reminderMinutes: mission.type === "shortterm" ? (mission.timeProps as ShortProps).reminderMinutes ?? 0 : 0,
    startDate: mission.type === "longterm" ? formatDateTime((mission.timeProps as LongProps).startDate) : "",
    endDate: mission.type === "longterm" ? formatDateTime((mission.timeProps as LongProps).endDate) : "",
  });
  const [showDateWarning, setShowDateWarning] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<{
    mission: Mission;
    newTimeProps: ShortProps | LongProps;
    parentId: string | null;
    parentEndDate: Date;
  } | null>(null);
  const [pendingDueDate, setPendingDueDate] = useState<{
    mission: Mission;
    newDueDate: Date;
  } | null>(null);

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
    let timeProps: ShortProps | LongProps;

    if (form.type === "shortterm") {
      const expectedStartTime = (mission.timeProps as ShortProps).expectedStartTime;
      const expectedDuration = parseInt(String(form.expectedDuration), 10);
      const dueDate = parseDate(form.dueDate) || now;

      timeProps = {
        parentId: (mission.timeProps as ShortProps).parentId || null,
        dueDate,
        expectedDuration,
        startTimeSet: expectedStartTime ? true : false,
        expectedStartTime,
        reminderMinutes: form.reminderMinutes,
      } as ShortProps;

      // Duration vs deadline check
      if (expectedStartTime) {
        const expectedEndTime = new Date(expectedStartTime.getTime() + expectedDuration * 60 * 1000);
        if (expectedEndTime > dueDate) {
          const adjustedDueDate = new Date(expectedEndTime.getTime() + 60 * 60 * 1000);
          setPendingDueDate({
            mission: {
              ...mission,
              title: form.title,
              categoryId: form.categoryId,
              type: form.type as Mission["type"],
              priority: form.priority as Priority,
              timeProps: { ...timeProps, dueDate: adjustedDueDate },
            },
            newDueDate: adjustedDueDate,
          });
          setShowDateWarning(true);
          return;
        }
      }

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
    } else {
      timeProps = {
        startDate: parseDate(form.startDate) || now,
        endDate: parseDate(form.endDate) || now,
        subTasks: [],
      } as LongProps;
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
    if (pendingDueDate) {
      dispatch({ type: "UPDATE", payload: pendingDueDate.mission });
      onClose();
    } else if (pendingUpdate) {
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
      dispatch({
        type: "UPDATE",
        payload: pendingUpdate.mission,
      });
      onClose();
    }
    setShowDateWarning(false);
    setPendingUpdate(null);
    setPendingDueDate(null);
  };

  const handleDateWarningCancel = () => {
    if (pendingDueDate) {
      // Save without adjusting deadline
      dispatch({ type: "UPDATE", payload: pendingDueDate.mission });
      onClose();
    }
    setShowDateWarning(false);
    setPendingUpdate(null);
    setPendingDueDate(null);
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
          <div className="form-group">
            <label>分类 {isSubtask && "(继承自父任务)"}</label>
            <Dropdown
              value={form.categoryId ?? "__none__"}
              options={[
                { value: "__none__", label: "默认" },
                ...categories.map((cat) => ({ value: cat.id, label: `${cat.emoji} ${cat.name}` })),
              ]}
              onChange={(val) => updateField("categoryId", val === "__none__" ? null : val)}
              disabled={isSubtask}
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
              <div className="form-group">
                <label>提醒</label>
                <Dropdown
                  value={form.reminderMinutes}
                  options={[
                    { value: 0, label: "不提醒" },
                    { value: 15, label: "15分钟前" },
                    { value: 30, label: "30分钟前" },
                    { value: 60, label: "1小时前" },
                    { value: 1440, label: "1天前" },
                  ]}
                  onChange={(val) => updateField("reminderMinutes", val)}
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
        </div>
        <div className="detail-footer">
          <button className="cancel-btn" onClick={onClose}>取消</button>
          <button className="submit-btn" onClick={handleSave}>保存</button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDateWarning}
        title={pendingDueDate ? "截止日期早于预计完成时间" : "截止日期超出父任务范围"}
        message={
          pendingDueDate
            ? `预计完成时间（开始时间 + 持续时长）晚于截止日期。是否将截止日期延长至预计完成时间后的一小时？`
            : `该任务的截止日期晚于父任务的结束日期。是否需要将父任务的结束日期延长至该截止日期？`
        }
        confirmText="是"
        cancelText="否"
        onConfirm={handleDateWarningConfirm}
        onCancel={handleDateWarningCancel}
      />
    </div>
  );
}
