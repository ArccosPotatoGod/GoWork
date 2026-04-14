import { useState, useRef } from "react";
import { useMissionDispatch } from "../MissionList/MissionList";
import { Mission, Priority, ShortTermTimeProps, LongTermTimeProps, RepeatingTimeProps } from "../../types";
import { X } from "lucide-react";
import { formatDate, parseDate } from "./utils";

interface TaskDetailPanelProps {
  mission: Mission;
  onClose: () => void;
}

export default function TaskDetailPanel({ mission, onClose }: TaskDetailPanelProps) {
  const { dispatch } = useMissionDispatch();
  const [form, setForm] = useState({
    title: mission.title,
    class: mission.class,
    type: mission.type,
    priority: mission.priority,
    dueDate: mission.type === "shortterm" ? formatDate((mission.timeProps as ShortTermTimeProps).dueDate) : "",
    expectedDuration: mission.type === "shortterm" ? (mission.timeProps as ShortTermTimeProps).expectedDuration : 60,
    startDate: mission.type === "longterm" ? formatDate((mission.timeProps as LongTermTimeProps).startDate) : "",
    endDate: mission.type === "longterm" ? formatDate((mission.timeProps as LongTermTimeProps).endDate) : "",
    repeatInterval: mission.type === "repeating" ? (mission.timeProps as RepeatingTimeProps).repeatInterval : "weekly",
    nextDueDate: mission.type === "repeating" ? formatDate((mission.timeProps as RepeatingTimeProps).nextDueDate) : "",
  });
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
    let timeProps: ShortTermTimeProps | LongTermTimeProps | RepeatingTimeProps;

    if (form.type === "shortterm") {
      timeProps = {
        dueDate: parseDate(form.dueDate) || now,
        expectedDuration: parseInt(String(form.expectedDuration), 10),
        startTimeSet: (mission.timeProps as ShortTermTimeProps).startTimeSet || false,
        expectedStartTime: (mission.timeProps as ShortTermTimeProps).expectedStartTime,
      } as ShortTermTimeProps;
    } else if (form.type === "longterm") {
      timeProps = {
        startDate: parseDate(form.startDate) || now,
        endDate: parseDate(form.endDate) || now,
      } as LongTermTimeProps;
    } else {
      timeProps = {
        repeatInterval: form.repeatInterval as "daily" | "weekly" | "monthly",
        nextDueDate: parseDate(form.nextDueDate) || now,
      } as RepeatingTimeProps;
    }

    dispatch({
      type: "UPDATE",
      payload: {
        ...mission,
        title: form.title,
        class: form.class,
        type: form.type as Mission["type"],
        priority: form.priority as Priority,
        timeProps,
      },
    });
    onClose();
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
            <label>分类</label>
            <input value={form.class} onChange={(e) => updateField("class", e.target.value)} />
          </div>
          <div className="form-group">
            <label>类型</label>
            <div className="select-wrapper">
              <select value={form.type} onChange={(e) => updateField("type", e.target.value)}>
                <option value="shortterm">短期任务</option>
                <option value="longterm">长期任务</option>
                <option value="repeating">重复任务</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>优先级</label>
            <div className="select-wrapper">
              <select className="priority-select" value={form.priority} onChange={(e) => updateField("priority", Number(e.target.value))}>
                <option value={1}>重要且紧急</option>
                <option value={2}>重要但不紧急</option>
                <option value={3}>紧急但不重要</option>
                <option value={4}>不重要不紧急</option>
              </select>
            </div>
          </div>

          {form.type === "shortterm" && (
            <>
              <div className="form-group">
                <label>截止日期</label>
                <input type="date" value={form.dueDate} onChange={(e) => updateField("dueDate", e.target.value)} />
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
                <input type="date" value={form.startDate} onChange={(e) => updateField("startDate", e.target.value)} />
              </div>
              <div className="form-group">
                <label>结束日期</label>
                <input type="date" value={form.endDate} onChange={(e) => updateField("endDate", e.target.value)} />
              </div>
            </>
          )}

          {form.type === "repeating" && (
            <>
              <div className="form-group">
                <label>重复间隔</label>
                <select value={form.repeatInterval} onChange={(e) => updateField("repeatInterval", e.target.value)}>
                  <option value="daily">每天</option>
                  <option value="weekly">每周</option>
                  <option value="monthly">每月</option>
                </select>
              </div>
              <div className="form-group">
                <label>下次执行</label>
                <input type="date" value={form.nextDueDate} onChange={(e) => updateField("nextDueDate", e.target.value)} />
              </div>
            </>
          )}
        </div>
        <div className="detail-footer">
          <button className="cancel-btn" onClick={onClose}>取消</button>
          <button className="submit-btn" onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}