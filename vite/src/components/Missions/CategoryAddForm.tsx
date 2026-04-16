import { useState } from "react";
import { Plus } from "lucide-react";
import IconPicker from "./IconPicker";
import { Category } from "../../model/types";

interface CategoryAddFormProps {
  onAdd: (category: Category) => void;
}

export default function CategoryAddForm({ onAdd }: CategoryAddFormProps) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📁");

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ id: crypto.randomUUID(), name: trimmed, emoji });
    setName("");
    setEmoji("📁");
  };

  return (
    <div className="add-class">
      <IconPicker value={emoji} onChange={setEmoji} />
      <input
        placeholder="新分类"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />
      <button onClick={handleSubmit}>
        <Plus size={16} />
      </button>
    </div>
  );
}
