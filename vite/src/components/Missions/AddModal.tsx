import { useState, useEffect } from "react";
import { Mission, Priority, ShortProps, LongProps, Category } from "../../model/types";
import { X } from "lucide-react";
import { generateId, formatDateTime, parseDate } from "./utils";
import Dropdown from "../utils/Dropdown";

interface AddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (mission: Mission) => void;
  defaultCategoryId: string | null;
  categories: Category[];
}

export default function AddModal({ isOpen, onClose, onAdd, defaultCategoryId, categories }: AddModalProps) {
  const [form, setForm] = useState({
    title: "",
    categoryId: defaultCategoryId,
    type: "shortterm" as Mission["type"],
    priority: 2 as Priority,
    dueDate: formatDateTime(new Date()),
    expectedDuration: 60,
    startDate: formatDateTime(new Date()),
    endDate: formatDateTime(new Date()),
  });

  // Sync categoryId when user switches category, and reset form on open
  useEffect(() => {
    if (defaultCategoryId !== undefined) {
      setForm((f) => ({ ...f, categoryId: defaultCategoryId }));
    }
  }, [defaultCategoryId]);

  useEffect(() => {
    if (isOpen) {
      setForm((f) => ({
        ...f,
        title: "",
        categoryId: defaultCategoryId ?? null,
        type: "shortterm",
        priority: 2,
        dueDate: formatDateTime(new Date()),
        expectedDuration: 60,
        startDate: formatDateTime(new Date()),
        endDate: formatDateTime(new Date()),
      }));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const now = new Date();
    let timeProps: ShortProps | LongProps;

    if (form.type === "shortterm") {
      timeProps = {
        parentId: null,
        dueDate: parseDate(form.dueDate) || new Date(),
        expectedDuration: parseInt(String(form.expectedDuration), 10),
      } as ShortProps;
    } else {
      timeProps = {
        startDate: parseDate(form.startDate) || new Date(),
        endDate: parseDate(form.endDate) || new Date(),
        subTasks: [],
      } as LongProps;
    }

    const newMission: Mission = {
      categoryId: form.categoryId,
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
            <label>类型</label>
            <Dropdown
              value={form.type}
              options={[
                { value: "shortterm", label: "短期任务" },
                { value: "longterm", label: "长期任务" },
              ]}
              onChange={(val) => setForm({ ...form, type: val })}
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
              onChange={(val) => setForm({ ...form, priority: val as Priority })}
            />
          </div>
          <div className="form-group">
            <label>分类</label>
            <Dropdown
              value={form.categoryId ?? "__none__"}
              options={[
                { value: "__none__", label: "默认" },
                ...categories.map((cat) => ({ value: cat.id, label: `${cat.emoji} ${cat.name}` })),
              ]}
              onChange={(val) => setForm((f) => ({ ...f, categoryId: val === "__none__" ? null : val }))}
            />
          </div>
          {form.type === "shortterm" && (
            <>
              <div className="form-group">
                <label>截止日期</label>
                <input
                  type="datetime-local"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>预计耗时（分钟）</label>
                <input
                  type="number"
                  value={form.expectedDuration}
                  onChange={(e) => setForm({ ...form, expectedDuration: parseInt(e.target.value, 10) })}
                  min="1"
                />
              </div>
            </>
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
