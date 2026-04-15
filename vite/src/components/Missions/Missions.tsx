import { useState, useMemo } from "react";
import { useMissionList, useMissionDispatch } from "../MissionList/MissionList";
import { Mission, ShortProps } from "../../types";
import "./Missions.css";
import { Plus } from "lucide-react";
import { generateId } from "./utils";
import TaskCard from "./TaskCard";
import AddModal from "./AddModal";
import TaskDetailPanel from "./TaskDetailPanel";
import { useToast } from "../Toast/Toast";
import ConfirmDialog from "../ConfirmDialog";

// 主组件
export default function Missions() {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const { showToast } = useToast();
  const [activeClass, setActiveClass] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMission, setEditingMission] = useState<Mission | null>(null);
  const [quickTitle, setQuickTitle] = useState("");
  const [newClassName, setNewClassName] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);

  const allClasses = useMemo(
    () => [...new Set(missions.filter((m) => !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId)).map((m) => m.class))].sort(),
    [missions]
  );
  const filtered = useMemo(
    () =>
      missions
        .filter((m) => !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId) && (activeClass ? m.class === activeClass : true))
        .sort((a, b) => {
          const aHasSubs = missions.some((sub) => sub.type === "shortterm" && (sub.timeProps as ShortProps).parentId === a.id);
          const bHasSubs = missions.some((sub) => sub.type === "shortterm" && (sub.timeProps as ShortProps).parentId === b.id);
          if (aHasSubs && a.completed && !b.completed) return 1;
          if (bHasSubs && b.completed && !a.completed) return -1;
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return 0;
        }),
    [missions, activeClass]
  );

  const handleAddClass = () => {
    const trimmed = newClassName.trim();
    if (trimmed) {
      setActiveClass(trimmed);
      setNewClassName("");
    }
  };

  const handleAdd = (mission: Mission) => dispatch({ type: "ADD", payload: mission });
  const handleToggle = (id: string) => {
    const task = missions.find((m) => m.id === id);
    if (!task) return;

    const taskParentId = task.type === "shortterm" ? (task.timeProps as ShortProps).parentId : null;
    if (taskParentId) {
      const wasCompleted = task.completed;
      dispatch({ type: "TOGGLE_MISSION", payload: id });

      const siblings = missions.filter((m) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === taskParentId);
      const parent = missions.find((m) => m.id === taskParentId);

      if (parent) {
        if (wasCompleted) {
          if (parent.completed) dispatch({ type: "TOGGLE_MISSION", payload: parent.id });
        } else {
          const allDone = siblings.every((s) => s.id === id || s.completed);
          if (allDone && !parent.completed) {
            dispatch({ type: "TOGGLE_MISSION", payload: parent.id });
          }
        }
      }
      return;
    }

    const subs = missions.filter((m) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === id);
    if (subs.length > 0) {
      showToast("请先完成所有子任务", "error");
      return;
    }

    dispatch({ type: "TOGGLE_MISSION", payload: id });
  };
  const handleDelete = (id: string) => {
    const task = missions.find((m) => m.id === id);
    if (task) {
      setDeleteConfirm({ id, title: task.title });
    }
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    missions.filter((m) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === deleteConfirm.id).forEach((sub) => {
      dispatch({ type: "REMOVE", payload: sub.id });
    });
    dispatch({ type: "REMOVE", payload: deleteConfirm.id });
    setDeleteConfirm(null);
  };

  const handleQuickAdd = () => {
    const title = quickTitle.trim();
    if (!title) return;
    const now = new Date();

    const newMission: Mission = {
      class: activeClass || "默认",
      id: generateId(),
      title,
      description: null,
      createdDate: now,
      type: "shortterm",
      timeProps: { parentId: null, dueDate: now, expectedDuration: 60, startTimeSet: false } as ShortProps,
      completed: false,
      priority: 2,
    };

    dispatch({ type: "ADD", payload: newMission });
    setQuickTitle("");
  };

  return (
    <div className="missions-page">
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
            <span className="count">{missions.filter((m) => !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId)).length}</span>
          </li>
          {allClasses.map((cls) => (
            <li
              key={cls}
              className={`class-item ${activeClass === cls ? "active" : ""}`}
              onClick={() => setActiveClass(cls)}
            >
              <span>{cls}</span>
              <span className="count">
                {missions.filter((m) => !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId) && m.class === cls).length}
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

      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title="删除任务"
        message={`确定删除任务「${deleteConfirm?.title}」及其所有子任务吗？此操作不可恢复。`}
        confirmText="删除"
        cancelText="取消"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm(null)}
        danger
      />
    </div>
  );
}