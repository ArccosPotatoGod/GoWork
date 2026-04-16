import { useState, useMemo } from "react";
import { useMissionList, useMissionDispatch } from "../../model/mission/context";
import { useCategoryList, useCategoryDispatch } from "../../model/category/context";
import { Mission, ShortProps } from "../../model/types";
import "./Missions.css";
import TaskCard from "./TaskCard";
import AddModal from "./AddModal";
import TaskDetailPanel from "./TaskDetailPanel";
import CategorySidebar from "./CategorySidebar";
import TaskHeader from "./TaskHeader";
import { useToast } from "../Toast/Toast";
import ConfirmDialog from "../ConfirmDialog";

export default function Missions() {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const { categories } = useCategoryList();
  const { dispatch: categoryDispatch } = useCategoryDispatch();
  const { showToast } = useToast();
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMission, setEditingMission] = useState<Mission | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);

  const topLevelMissions = missions.filter(
    (m) => !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId)
  );

  const filtered = useMemo(
    () =>
      topLevelMissions
        .filter((m) => activeCategoryId === null || m.categoryId === activeCategoryId)
        .sort((a, b) => {
          const aHasSubs = missions.some((sub) => sub.type === "shortterm" && (sub.timeProps as ShortProps).parentId === a.id);
          const bHasSubs = missions.some((sub) => sub.type === "shortterm" && (sub.timeProps as ShortProps).parentId === b.id);
          if (aHasSubs && a.completed && !b.completed) return 1;
          if (bHasSubs && b.completed && !a.completed) return -1;
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return 0;
        }),
    [topLevelMissions, missions, activeCategoryId]
  );

  const missionCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    topLevelMissions.forEach((m) => {
      if (m.categoryId) {
        counts[m.categoryId] = (counts[m.categoryId] ?? 0) + 1;
      }
    });
    return counts;
  }, [topLevelMissions]);

  const getCategoryName = (id: string | null): string => {
    if (id === null) return "全部任务";
    const cat = categories.find((c) => c.id === id);
    return cat ? cat.name : "全部任务";
  };

  const getCategoryTitle = (id: string | null): string => {
    if (id === null) return "全部任务";
    const cat = categories.find((c) => c.id === id);
    return cat ? `${cat.emoji} ${cat.name}` : "全部任务";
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

  return (
    <div className="missions-page">
      <CategorySidebar
        categories={categories}
        activeCategoryId={activeCategoryId}
        missionCountByCategory={missionCountByCategory}
        onSelectCategory={setActiveCategoryId}
        onAddCategory={(cat) => categoryDispatch({ type: "ADD", payload: cat })}
        onUpdateCategory={(cat) => categoryDispatch({ type: "UPDATE", payload: cat })}
      />

      <main className="missions-main">
        <TaskHeader
          title={getCategoryTitle(activeCategoryId)}
          onQuickAdd={handleAdd}
          onOpenAddModal={() => setShowAddModal(true)}
        />

        <div className="task-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <p>{activeCategoryId ? `暂无「${getCategoryName(activeCategoryId)}」任务` : "暂无任务"}</p>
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
        defaultCategoryId={activeCategoryId}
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
