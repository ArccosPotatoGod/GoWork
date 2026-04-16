import { Check, Trash2 } from "lucide-react";
import IconPicker from "./IconPicker";
import { Category } from "../../model/types";
import "./CategoryItem.css";

interface CategoryItemProps {
  category: Category;
  isActive: boolean;
  isEditing: boolean;
  editingName: string;
  editingEmoji: string;
  missionCount: number;
  onSelect: () => void;
  onStartEdit: () => void;
  onNameChange: (name: string) => void;
  onEmojiChange: (emoji: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onPointerDown: () => void;
  onDelete: (id: string) => void;
}

export default function CategoryItem({
  category,
  isActive,
  isEditing,
  editingName,
  editingEmoji,
  missionCount,
  onSelect,
  onStartEdit,
  onNameChange,
  onEmojiChange,
  onSave,
  onCancel,
  onPointerDown,
  onDelete,
}: CategoryItemProps) {
  if (isEditing) {
    return (
      <li className="class-item class-item-editing" onPointerDown={onPointerDown}>
        <IconPicker value={editingEmoji} onChange={onEmojiChange} />
        <input
          className="class-edit-input"
          value={editingName}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSave();
            if (e.key === "Escape") onCancel();
          }}
          autoFocus
        />
        <button className="class-edit-btn save" onClick={onSave} title="保存">
          <Check size={14} />
        </button>
        <button className="class-edit-btn cancel" onClick={onCancel} title="取消">
          ×
        </button>
      </li>
    );
  }

  return (
    <li
      className={`class-item ${isActive ? "active" : ""}`}
      onClick={onSelect}
      onDoubleClick={onStartEdit}
    >
      <span>{category.emoji} {category.name}</span>
      <span className="count">{missionCount}</span>
      <button
        className="class-delete-btn"
        onClick={(e) => { e.stopPropagation(); onDelete(category.id); }}
        title="删除分类"
      >
        <Trash2 size={14} />
      </button>
    </li>
  );
}
