import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import "./IconPicker.css";

const CATEGORY_EMOJIS = [
  "📁", "📂", "🗂️", "📑", "🔖", "🏷️",
  "💼", "📊", "📈", "📉", "📋", "📌",
  "🎯", "⭐", "💡", "🔥", "✨", "🌟",
  "🏠", "🏢", "🏫", "🏥", "🏦", "🏪",
  "✈️", "🚗", "🚲", "🛒", "🎒",
  "💻", "📱", "⌨️", "🖥️", "📷", "🎥",
  "🎮", "🎨", "🎭", "🎪", "🎬", "🎤",
  "📚", "📖", "✏️", "📝", "📃", "📄",
  "💊", "🏋️", "🧘", "🏃", "⚽", "🏀",
  "🍎", "🥗", "☕", "🍵", "🍕", "🎂",
  "🌸", "🌺", "🌻", "🌹", "🌷", "🌵",
  "🐶", "🐱", "🐰", "🦊", "🐸", "🐵",
  "💰", "💳", "🎁", "💎", "🔑", "🎵",
];

interface IconPickerProps {
  value: string;
  onChange: (emoji: string) => void;
}

export default function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="icon-picker" ref={ref}>
      <button
        type="button"
        className="icon-picker-trigger"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="icon-picker-current">{value || "📁"}</span>
        <ChevronDown size={12} className={`icon-picker-arrow${open ? " open" : ""}`} />
      </button>
      {open && (
        <div className="icon-picker-menu">
          {CATEGORY_EMOJIS.map((emoji) => (
            <div
              key={emoji}
              className={`icon-picker-option${emoji === value ? " selected" : ""}`}
              onClick={() => { onChange(emoji); setOpen(false); }}
            >
              {emoji}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
