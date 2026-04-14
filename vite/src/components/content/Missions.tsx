import { useState } from "react";
import { useMissionList, useMissionDispatch } from "./MissionList";
import { Mission, ShortTermTimeProps, LongTermTimeProps, RepeatingTimeProps } from "../../types";
import "./Missions.css";
import { Plus, Check, ChevronDown, ChevronUp, X, Clock, Edit3 } from "lucide-react";

const generateId = (): string => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

const parseDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  return new Date(dateStr);
};

// 判断短期任务是否已排时间
const isScheduled = (mission: Mission): boolean => {
  return mission.type === "shortterm" && (mission.timeProps as ShortTermTimeProps).startTimeSet === true;
};

// 子任务卡片
const SubTaskItem = ({ task, onToggle }: { task: Mission; onToggle: (id: string) => void }) => {
  return (
    <div className="subtask-item">
      <button className="checkbox" onClick={() => onToggle(task.id)}>
        {task.completed ? <Check size={16} /> : <div className="empty-check" />}
      </button>
      <span className={`subtask-title ${task.completed ? "completed" : ""}`}>{task.title}</span>
    </div>
  );
};

// 任务详情面板
const TaskDetailPanel = ({ mission, onClose }: { mission: Mission; onClose: () => void }) => {
  const { dispatch } = useMissionDispatch();
  const [form, setForm] = useState({
    title: mission.title,
    class: mission.class,
    type: mission.type,
    dueDate: mission.type === "shortterm" ? formatDate((mission.timeProps as ShortTermTimeProps).dueDate) : "",
    expectedDuration: mission.type === "shortterm" ? (mission.timeProps as ShortTermTimeProps).expectedDuration : 60,
    startDate: mission.type === "longterm" ? formatDate((mission.timeProps as LongTermTimeProps).startDate) : "",
    endDate: mission.type === "longterm" ? formatDate((mission.timeProps as LongTermTimeProps).endDate) : "",
    repeatInterval: mission.type === "repeating" ? (mission.timeProps as RepeatingTimeProps).repeatInterval : "weekly",
    nextDueDate: mission.type === "repeating" ? formatDate((mission.timeProps as RepeatingTimeProps).nextDueDate) : "",
  });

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
        timeProps,
      },
    });
    onClose();
  };

  return (
    <div className="detail-panel-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <h3>任务详情</h3>
          <button className="close-btn" onClick={onClose}>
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
            <select value={form.type} onChange={(e) => updateField("type", e.target.value)}>
              <option value="shortterm">短期任务</option>
              <option value="longterm">长期任务</option>
              <option value="repeating">重复任务</option>
            </select>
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
};

// 任务卡片
const TaskCard = ({ mission, onToggle, onEdit }: TaskCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();

  // 获取子任务
  const subTasks = missions.filter((m: Mission) => m.parentId === mission.id);

  const handleAddSubTask = () => {
    const title = window.prompt("输入子任务标题：");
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
    };

    dispatch({ type: "ADD", payload: newTask });
  };

  return (
    <div className={`task-card ${mission.completed ? "completed" : ""}`}>
      <div className="task-header">
        <button
          className="checkbox"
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
      </div>

      {expanded && subTasks.length > 0 && (
        <div className="task-body subtask-list">
          {subTasks.map((sub) => (
            <SubTaskItem key={sub.id} task={sub} onToggle={onToggle} />
          ))}
          {subTasks.length === 0 && (
            <div className="empty-subtask">暂无子任务</div>
          )}
          <button className="add-subtask-btn" onClick={handleAddSubTask}>
            <Plus size={14} />
            添加子任务
          </button>
        </div>
      )}

      {expanded && subTasks.length === 0 && (
        <div className="task-body subtask-list">
          <div className="empty-subtask">暂无子任务</div>
          <button className="add-subtask-btn" onClick={handleAddSubTask}>
            <Plus size={14} />
            添加子任务
          </button>
        </div>
      )}
    </div>
  );
};

interface TaskCardProps {
  mission: Mission;
  onToggle: (id: string) => void;
  onEdit: (mission: Mission) => void;
}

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
  const [editingMission, setEditingMission] = useState<Mission | null>(null);
  const [quickTitle, setQuickTitle] = useState("");
  const [newClassName, setNewClassName] = useState("");

  const allClasses = [...new Set(missions.filter(m => m.parentId === null).map((m) => m.class))].sort();
  const filtered = missions.filter((m) => m.parentId === null && (activeClass ? m.class === activeClass : true));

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
            <span className="count">{missions.filter((m) => m.parentId === null).length}</span>
          </li>
          {allClasses.map((cls) => (
            <li
              key={cls}
              className={`class-item ${activeClass === cls ? "active" : ""}`}
              onClick={() => setActiveClass(cls)}
            >
              <span>{cls}</span>
              <span className="count">
                {missions.filter((m) => m.parentId === null && m.class === cls).length}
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
                onEdit={setEditingMission}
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

      {editingMission && (
        <TaskDetailPanel mission={editingMission} onClose={() => setEditingMission(null)} />
      )}
    </div>
  );
}