import { useState, useRef, useEffect } from "react";
import { Category } from "../../model/types";
import CategoryItem from "./CategoryItem";
import CategoryAddForm from "./CategoryAddForm";
import "./CategorySidebar.css";

interface CategorySidebarProps {
  categories: Category[];
  activeCategoryId: string | null;
  missionCountByCategory: Record<string, number>;
  onSelectCategory: (id: string | null) => void;
  onAddCategory: (category: Category) => void;
  onUpdateCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
}

export default function CategorySidebar({
  categories,
  activeCategoryId,
  missionCountByCategory,
  onSelectCategory,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategorySidebarProps) {
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingEmoji, setEditingEmoji] = useState("");
  const listRef = useRef<HTMLUListElement>(null);
  const isDragging = useRef(false);

  const totalCount = Object.values(missionCountByCategory).reduce((a, b) => a + b, 0);

  const defaultCount = missionCountByCategory["__default__"] ?? 0;

  const startEditing = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setEditingName(cat.name);
    setEditingEmoji(cat.emoji);
  };

  const saveEditing = () => {
    if (!editingCategoryId) return;
    const trimmed = editingName.trim();
    if (!trimmed) return;
    onUpdateCategory({ id: editingCategoryId, name: trimmed, emoji: editingEmoji });
    setEditingCategoryId(null);
  };

  const cancelEditing = () => {
    setEditingCategoryId(null);
  };

  // Auto-cancel on outside click (ignore drags)
  useEffect(() => {
    if (!editingCategoryId) return;
    const handleMouseDown = () => { isDragging.current = false; };
    const handleMouseUp = (e: MouseEvent) => {
      if (isDragging.current) return;
      const el = e.target as Node;
      if (listRef.current && !listRef.current.contains(el)) {
        cancelEditing();
      }
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [editingCategoryId]);

  return (
    <aside className="missions-sidebar">
      <div className="sidebar-header">
        <h3>分类</h3>
      </div>
      <ul className="class-list" ref={listRef}>
        <li
          className={`class-item ${!activeCategoryId ? "active" : ""}`}
          onClick={() => onSelectCategory(null)}
        >
          <span>全部</span>
          <span className="count">{totalCount}</span>
        </li>
        <li
          className={`class-item ${activeCategoryId === "__default__" ? "active" : ""}`}
          onClick={() => onSelectCategory("__default__")}
        >
          <span>默认</span>
          <span className="count">{defaultCount}</span>
        </li>
        {categories.map((cat) => (
          <CategoryItem
            key={cat.id}
            category={cat}
            isActive={activeCategoryId === cat.id}
            isEditing={editingCategoryId === cat.id}
            editingName={editingName}
            editingEmoji={editingEmoji}
            missionCount={missionCountByCategory[cat.id] ?? 0}
            onSelect={() => onSelectCategory(cat.id)}
            onStartEdit={() => startEditing(cat)}
            onNameChange={setEditingName}
            onEmojiChange={setEditingEmoji}
            onSave={saveEditing}
            onCancel={cancelEditing}
            onPointerDown={() => { isDragging.current = true; }}
            onDelete={onDeleteCategory}
          />
        ))}
      </ul>
      <CategoryAddForm onAdd={onAddCategory} />

      <div className="sidebar-placeholder">
        <span>更多功能敬请期待</span>
      </div>
    </aside>
  );
}
