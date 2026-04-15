import { useState } from "react";
import { Mission, Priority, ShortProps, LongProps, RepeatingProps } from "../../types";
import { X } from "lucide-react";
import { generateId, formatDateTime, parseDate } from "./utils";
import { useToast } from "../Toast/Toast";

interface AddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (mission: Mission) => void;
  defaultClass: string | null;
}

export default function AddModal({ isOpen, onClose, onAdd, defaultClass }: AddModalProps) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    title: "",
    class: defaultClass || "",
    type: "shortterm" as Mission["type"],
    priority: 2 as Priority,
    dueDate: formatDateTime(new Date()),
    expectedDuration: 60,
    startDate: formatDateTime(new Date()),
    endDate: formatDateTime(new Date()),
    repeatInterval: "weekly" as "daily" | "weekly" | "monthly",
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (!form.class) {
      showToast("请输入分类", "error");
      return;
    }

    const now = new Date();
    let timeProps: ShortProps | LongProps | RepeatingProps;

    if (form.type === "shortterm") {
      timeProps = {
        parentId: null,
        dueDate: parseDate(form.dueDate) || new Date(),
        expectedDuration: parseInt(String(form.expectedDuration), 10),
      } as ShortProps;
    } else if (form.type === "longterm") {
      timeProps = {
        startDate: parseDate(form.startDate) || new Date(),
        endDate: parseDate(form.endDate) || new Date(),
        subTasks: [],
      } as LongProps;
    } else {
      timeProps = {
        repeatInterval: form.repeatInterval,
        nextDueDate: parseDate(form.dueDate) || new Date(),
      } as RepeatingProps;
    }

    const newMission: Mission = {
      class: form.class,
      id: generateId(),
      title: form.title.trim(),
      description: null,
      createdDate: now,
      type: form.type,
      timeProps,
      completed: false,
      priority: form.priority,
    };

    onAdd(newMission);
    onClose();
    setForm({
      title: "",
      class: form.class,
      type: "shortterm",
      priority: 2,
      dueDate: formatDateTime(new Date()),
      expectedDuration: 60,
      startDate: formatDateTime(new Date()),
      endDate: formatDateTime(new Date()),
      repeatInterval: "weekly",
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>新建任务</h3>
          <button className="close-btn" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>标题 *</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="任务名称"
            />
          </div>
          <div className="form-group">
            <label>分类 *</label>
            <input
              value={form.class}
              onChange={(e) => setForm({ ...form, class: e.target.value })}
              placeholder="如：学习、工作"
            />
          </div>
          <div className="form-group">
            <label>类型</label>
            <div className="select-wrapper">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Mission["type"] })}
              >
                <option value="shortterm">短期任务</option>
                <option value="longterm">长期任务</option>
                <option value="repeating">重复任务</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>优先级</label>
            <div className="select-wrapper">
              <select
                className="priority-select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) as Priority })}
              >
                <option value={1}>重要且紧急</option>
                <option value={2}>重要但不紧急</option>
                <option value={3}>紧急但不重要</option>
                <option value={4}>不重要不紧急</option>
              </select>
            </div>
          </div>
          {(form.type === "shortterm" || form.type === "repeating") && (
            <div className="form-group">
              <label>截止日期</label>
              <input
                type="datetime-local"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          )}
          {form.type === "repeating" && (
            <div className="form-group">
              <label>重复周期</label>
              <select
                value={form.repeatInterval}
                onChange={(e) => setForm({ ...form, repeatInterval: e.target.value as "daily" | "weekly" | "monthly" })}
              >
                <option value="daily">每天</option>
                <option value="weekly">每周</option>
                <option value="monthly">每月</option>
              </select>
            </div>
          )}
          {form.type === "shortterm" && (
            <div className="form-group">
              <label>预计耗时（分钟）</label>
              <input
                type="number"
                value={form.expectedDuration}
                onChange={(e) => setForm({ ...form, expectedDuration: parseInt(e.target.value, 10) })}
                min="1"
              />
            </div>
          )}
          {form.type === "longterm" && (
            <>
              <div className="form-group">
                <label>开始日期</label>
                <input
                  type="datetime-local"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>结束日期</label>
                <input
                  type="datetime-local"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </>
          )}
          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="submit-btn">
              创建
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}