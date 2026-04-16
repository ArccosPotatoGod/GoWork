import { useState, useEffect, useRef, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "./Dropdown.css";

export interface DropdownOption<T extends string | number> {
  value: T;
  label: string;
  color?: string;
  bgColor?: string;
}

interface DropdownProps<T extends string | number> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (val: T) => void;
  disabled?: boolean;
  renderOption?: (option: DropdownOption<T>) => ReactNode;
  style?: React.CSSProperties;
}

export default function Dropdown<T extends string | number>({
  value,
  options,
  onChange,
  disabled = false,
  renderOption,
  style,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleScroll = () => {
      if (open) updateMenuPosition();
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  const updateMenuPosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    }
  };

  const handleToggle = () => {
    if (!disabled) {
      if (!open) updateMenuPosition();
      setOpen((o) => !o);
    }
  };

  return (
    <div className={`dropdown ${disabled ? "dropdown-disabled" : ""}`} ref={ref} style={style}>
      <button
        type="button"
        ref={triggerRef}
        className={`dropdown-trigger ${open ? "open" : ""}`}
        onClick={handleToggle}
        disabled={disabled}
      >
        {renderOption && selected ? (
          renderOption(selected)
        ) : (
          <span className="dropdown-value">{selected?.label ?? ""}</span>
        )}
        <ChevronDown size={14} className={`dropdown-arrow${open ? " open" : ""}`} />
      </button>
      {open && (
        <div
          className="dropdown-menu"
          style={{ position: "fixed", top: menuPos.top, left: menuPos.left, width: menuPos.width }}
        >
          {options.map((opt) => (
            <div
              key={String(opt.value)}
              className={`dropdown-option${opt.value === value ? " selected" : ""}`}
              style={opt.bgColor ? { backgroundColor: opt.bgColor, color: opt.color } : undefined}
              onClick={() => { onChange(opt.value); setOpen(false); }}
            >
              {renderOption ? renderOption(opt) : opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
