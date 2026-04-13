import { useState } from "react";
import { useMissionList, useMissionDispatch } from "./MissionList";
import { Mission, ShortTermTimeProps, LongTermTimeProps, RepeatingTimeProps } from "../../types";
import "./Missions.css";
import { Plus, Trash2, Check, ChevronDown, ChevronUp, X, Clock } from "lucide-react";

const generateId = (): string => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

const formatDateTime = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const parseDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  return new Date(dateStr);
};

// 判断短期任务是否已排时间
const isScheduled = (mission: Mission): boolean => {
  return mission.type === "shortterm" && (mission.timeProps as ShortTermTimeProps).startTimeSet === true;
};

interface TaskCardProps {
  mission: Mission;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

// 任务卡片
const TaskCard = ({ mission, onToggle, onDelete }: TaskCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const { dispatch } = useMissionDispatch();

  const updateField = (field: string, value: unknown) => {
    let updated = { ...mission };

    if (field === "title") {
      updated.title = value as string;
    } else if (field === "description") {
      updated.description = (value as string) || null;
    } else if (field === "class") {
      updated.class = value as string;
    } else if (field === "type") {
      const newType = value as Mission["type"];
      let newTimeProps: ShortTermTimeProps | LongTermTimeProps | RepeatingTimeProps;
      if (newType === "shortterm") {
        newTimeProps = { dueDate: new Date(), expectedDuration: 60, startTimeSet: false } as ShortTermTimeProps;
      } else if (newType === "longterm") {
        newTimeProps = { startDate: new Date(), endDate: new Date() } as LongTermTimeProps;
      } else {
        newTimeProps = { repeatInterval: "weekly", nextDueDate: new Date() } as RepeatingTimeProps;
      }
      updated = { ...updated, type: newType, timeProps: newTimeProps };
    } else if (field.startsWith("timeProps.")) {
      const key = field.split(".")[1];
      const tp = mission.timeProps as ShortTermTimeProps;
      if (key === "expectedStartTime") {
        updated.timeProps = { ...tp, expectedStartTime: parseDate(value as string) || undefined, startTimeSet: true };
      } else if (key === "dueDate") {
        updated.timeProps = { ...tp, dueDate: parseDate(value as string) || new Date() };
      } else if (key === "expectedDuration") {
        updated.timeProps = { ...tp, expectedDuration: parseInt(value as string, 10) };
      }
    } else {
      return;
    }

    dispatch({ type: "UPDATE", payload: updated as Mission });
  };

  const renderTypeBadge = () => {
    const types = { shortterm: "短期", longterm: "长期", repeating: "重复" };
    return <span className={`type-badge ${mission.type}`}>{types[mission.type]}</span>;
  };

  return (
    <div className={`task-card ${mission.completed ? "completed" : ""}`}>
      <div className="task-header" onClick={() => setExpanded(!expanded)}>
        <button
          className="checkbox"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(mission.id);
          }}
        >
          {mission.completed ? <Check size={18} /> : <div className="empty-check" />}
        </button>
        <span className="task-title">{mission.title}</span>
        {renderTypeBadge()}
        {mission.type === "shortterm" && !isScheduled(mission) && (
          <span className="unscheduled-badge">
            <Clock size={14} />
          </span>
        )}
        <span className="expand-icon">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </div>

      {expanded && (
        <div className="task-body">
          <div className="task-meta">
            <div className="meta-row">
              <span className="label">分类</span>
              <input
                className="meta-input"
                value={mission.class}
                onChange={(e) => updateField("class", e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div className="meta-row">
              <span className="label">类型</span>
              <select
                className="meta-select"
                value={mission.type}
                onChange={(e) => updateField("type", e.target.value)}
                onClick={(e) => e.stopPropagation()}
              >
                <option value="shortterm">短期任务</option>
                <option value="longterm">长期任务</option>
                <option value="repeating">重复任务</option>
              </select>
            </div>
          </div>

          {mission.type === "shortterm" && (
            <div className="task-dates">
              <div className="date-item">
                <span className="label">截止日期</span>
                <input
                  type="date"
                  className="meta-input"
                  value={formatDate((mission.timeProps as ShortTermTimeProps).dueDate)}
                  onChange={(e) => updateField("timeProps.dueDate", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="date-item">
                <span className="label">预期开始</span>
                <input
                  type="datetime-local"
                  className="meta-input datetime"
                  value={
                    (mission.timeProps as ShortTermTimeProps).expectedStartTime
                      ? formatDateTime((mission.timeProps as ShortTermTimeProps).expectedStartTime)
                      : ""
                  }
                  onChange={(e) => updateField("timeProps.expectedStartTime", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="date-item">
                <span className="label">耗时(分钟)</span>
                <input
                  type="number"
                  className="meta-input short"
                  value={(mission.timeProps as ShortTermTimeProps).expectedDuration}
                  onChange={(e) => updateField("timeProps.expectedDuration", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  min="1"
                />
              </div>
            </div>
          )}

          {mission.type === "longterm" && (
            <div className="task-dates">
              <div className="date-item">
                <span className="label">开始日期</span>
                <input
                  type="date"
                  className="meta-input"
                  value={formatDate((mission.timeProps as LongTermTimeProps).startDate)}
                  onChange={(e) => updateField("timeProps.startDate", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="date-item">
                <span className="label">结束日期</span>
                <input
                  type="date"
                  className="meta-input"
                  value={formatDate((mission.timeProps as LongTermTimeProps).endDate)}
                  onChange={(e) => updateField("timeProps.endDate", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          )}

          {mission.type === "repeating" && (
            <div className="task-dates">
              <div className="date-item">
                <span className="label">重复间隔</span>
                <select
                  className="meta-select"
                  value={(mission.timeProps as RepeatingTimeProps).repeatInterval}
                  onChange={(e) =>
                    updateField("timeProps.repeatInterval", e.target.value)
                  }
                  onClick={(e) => e.stopPropagation()}
                >
                  <option value="daily">每天</option>
                  <option value="weekly">每周</option>
                  <option value="monthly">每月</option>
                </select>
              </div>
              <div className="date-item">
                <span className="label">下次执行</span>
                <input
                  type="date"
                  className="meta-input"
                  value={formatDate((mission.timeProps as RepeatingTimeProps).nextDueDate)}
                  onChange={(e) => updateField("timeProps.nextDueDate", e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          )}

          <div className="task-actions">
            <button className="delete-btn" onClick={() => onDelete(mission.id)}>
              <Trash2 size={16} />
              删除
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface AddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (mission: Mission) => void;
  defaultClass: string | null;
}

// 添加任务弹窗
const AddModal = ({ isOpen, onClose, onAdd, defaultClass }: AddModalProps) => {
  const [form, setForm] = useState({
    title: "",
    class: defaultClass || "",
    type: "shortterm" as Mission["type"],
    dueDate: formatDate(new Date()),
    expectedDuration: 60,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (!form.class) {
      alert("请输入分类");
      return;
    }

    const now = new Date();
    let timeProps: ShortTermTimeProps | LongTermTimeProps | RepeatingTimeProps;

    if (form.type === "shortterm") {
      timeProps = {
        dueDate: parseDate(form.dueDate) || new Date(),
        expectedDuration: parseInt(String(form.expectedDuration), 10),
      } as ShortTermTimeProps;
    } else if (form.type === "longterm") {
      timeProps = {
        startDate: parseDate(form.dueDate) || new Date(),
        endDate: parseDate(form.dueDate) || new Date(),
      } as LongTermTimeProps;
    } else {
      timeProps = {
        repeatInterval: "weekly",
        nextDueDate: parseDate(form.dueDate) || new Date(),
      } as RepeatingTimeProps;
    }

    const newMission: Mission = {
      parentId: null,
      class: form.class,
      id: generateId(),
      title: form.title.trim(),
      description: null,
      createdDate: now,
      type: form.type,
      timeProps,
      subTasks: [],
      completed: false,
    };

    onAdd(newMission);
    onClose();
    setForm({
      title: "",
      class: form.class,
      type: "shortterm",
      dueDate: formatDate(new Date()),
      expectedDuration: 60,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>新建任务</h3>
          <button className="close-btn" onClick={onClose}>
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
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as Mission["type"] })}
            >
              <option value="shortterm">短期任务</option>
              <option value="longterm">长期任务</option>
              <option value="repeating">重复任务</option>
            </select>
          </div>
          <div className="form-group">
            <label>截止日期</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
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
};

// 主组件
export default function Missions() {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const [activeClass, setActiveClass] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [newClassName, setNewClassName] = useState("");

  const allClasses = [...new Set(missions.map((m) => m.class))].sort();
  const filtered = activeClass
    ? missions.filter((m) => m.class === activeClass)
    : missions;

  const handleAddClass = () => {
    const trimmed = newClassName.trim();
    if (trimmed) {
      setActiveClass(trimmed);
      setNewClassName("");
    }
  };

  const handleAdd = (mission: Mission) => dispatch({ type: "ADD", payload: mission });
  const handleToggle = (id: string) =>
    dispatch({ type: "TOGGLE_MISSION", payload: id });
  const handleDelete = (id: string) => {
    if (window.confirm("确定删除？")) dispatch({ type: "REMOVE", payload: id });
  };

  const handleQuickAdd = () => {
    const title = quickTitle.trim();
    if (!title) return;
    const now = new Date();

    const newMission: Mission = {
      parentId: null,
      class: activeClass || "默认",
      id: generateId(),
      title,
      description: null,
      createdDate: now,
      type: "shortterm",
      timeProps: { dueDate: now, expectedDuration: 60, startTimeSet: false } as ShortTermTimeProps,
      subTasks: [],
      completed: false,
    };

    dispatch({ type: "ADD", payload: newMission });
    setQuickTitle("");
  };

  return (
    <div className="missions-page">
      {/* 侧边栏 */}
      <aside className="missions-sidebar">
        <div className="sidebar-header">
          <h3>分类</h3>
        </div>
        <ul className="class-list">
          <li
            className={`class-item ${!activeClass ? "active" : ""}`}
            onClick={() => setActiveClass(null)}
          >
            <span>全部</span>
            <span className="count">{missions.length}</span>
          </li>
          {allClasses.map((cls) => (
            <li
              key={cls}
              className={`class-item ${activeClass === cls ? "active" : ""}`}
              onClick={() => setActiveClass(cls)}
            >
              <span>{cls}</span>
              <span className="count">
                {missions.filter((m) => m.class === cls).length}
              </span>
            </li>
          ))}
        </ul>
        <div className="add-class">
          <input
            placeholder="新分类"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddClass()}
          />
          <button onClick={handleAddClass}>
            <Plus size={16} />
          </button>
        </div>
      </aside>

      {/* 主区域 */}
      <main className="missions-main">
        <div className="main-header">
          <h2>{activeClass || "全部任务"}</h2>
          <div className="header-actions">
            <div className="quick-add">
              <input
                placeholder="快速添加..."
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleQuickAdd()}
              />
              <button onClick={handleQuickAdd}>
                <Plus size={18} />
              </button>
            </div>
            <button className="add-btn" onClick={() => setShowAddModal(true)}>
              <Plus size={18} />
              添加任务
            </button>
          </div>
        </div>

        <div className="task-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <p>{activeClass ? `暂无「${activeClass}」任务` : "暂无任务"}</p>
            </div>
          ) : (
            filtered.map((m) => (
              <TaskCard
                key={m.id}
                mission={m}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </main>

      <AddModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAdd}
        defaultClass={activeClass}
      />
    </div>
  );
}