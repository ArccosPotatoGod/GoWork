import { useState } from "react";
import { Plus } from "lucide-react";
import { Mission, ShortProps } from "../../model/types";
import { generateId } from "./utils";

interface TaskHeaderProps {
  title: string;
  defaultCategoryId: string | null;
  onQuickAdd: (mission: Mission) => void;
  onOpenAddModal: () => void;
}

export default function TaskHeader({ title, defaultCategoryId, onQuickAdd, onOpenAddModal }: TaskHeaderProps) {
  const [quickTitle, setQuickTitle] = useState("");

  const handleQuickAdd = () => {
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    const now = new Date();
    const newMission: Mission = {
      categoryId: defaultCategoryId,
      id: generateId(),
      title: trimmed,
      description: null,
      createdDate: now,
      type: "shortterm",
      timeProps: { parentId: null, dueDate: now, expectedDuration: 60, startTimeSet: false } as ShortProps,
      completed: false,
      priority: 2,
    };
    onQuickAdd(newMission);
    setQuickTitle("");
  };

  return (
    <div className="main-header">
      <h2>{title}</h2>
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
        <button className="add-btn" onClick={onOpenAddModal}>
          <Plus size={18} />
          添加任务
        </button>
      </div>
    </div>
  );
}
