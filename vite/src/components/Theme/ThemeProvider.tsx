import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";
import { ThemeInfo } from "../../model/types";

interface ThemeContextValue {
  themes: ThemeInfo[];
  currentTheme: string;
  loading: boolean;
  switchTheme: (filename: string) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = "app-theme-filename";

// Default CSS variable fallbacks - used to ensure all vars have values
const DEFAULT_CSS_VARIABLES = `
:root {
  /* Background */
  --color-bg: #f3f4f6;
  --color-surface: #ffffff;
  --color-surface-hover: #f9fafb;
  --color-surface-active: #f1f5f9;
  /* Sidebar */
  --color-sidebar-bg: #ffffff;
  --color-sidebar-item-hover: #f3f4f6;
  /* Text */
  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;
  --color-text-muted: #9ca3af;
  --color-text-inverse: #ffffff;
  /* Border */
  --color-border: #e5e7eb;
  --color-border-light: #f3f4f6;
  --color-border-strong: #d1d5db;
  /* Primary - Orange */
  --color-primary: #f97316;
  --color-primary-hover: #ea580c;
  --color-primary-light: #fff7ed;
  --color-primary-text: #ffffff;
  /* Purple accent */
  --color-accent: #4f46e5;
  --color-accent-hover: #6366f1;
  --color-accent-light: #eef2ff;
  /* Success - Green */
  --color-success: #10b981;
  --color-success-light: #d1fae5;
  --color-success-text: #065f46;
  /* Warning - Amber */
  --color-warning: #f59e0b;
  --color-warning-light: #fef3c7;
  --color-warning-text: #92400e;
  /* Error - Red */
  --color-error: #ef4444;
  --color-error-light: #fee2e2;
  --color-error-text: #dc2626;
  /* Info - Blue */
  --color-info: #3b82f6;
  --color-info-light: #dbeafe;
  --color-info-text: #1e40af;
  /* Today indicator */
  --color-today: #4f46e5;
  --color-today-text: #ffffff;
  /* Complete */
  --color-complete-bg: #d1fae5;
  --color-complete-text: #065f46;
  /* Completed task card */
  --color-completed-card-bg: #e5e7eb;
  --color-completed-card-text: #9ca3af;
  --color-completed-card-border: #d1d5db;
  /* Titlebar */
  --color-titlebar-bg: #ffffff;
  --color-titlebar-border: #e5e7eb;
  --color-titlebar-text: #1e293b;
  --color-titlebar-btn: #64748b;
  --color-titlebar-btn-hover-bg: #f1f5f9;
  --color-titlebar-btn-close-hover: #ef4444;
  /* Timeline */
  --color-hour-cell-border: #4a4560;
  --color-drop-target: #eff6ff;
  --color-drop-preview: #f59e0b;
  --color-night: rgba(15, 12, 35, 0.6);
  --color-stars: rgba(255, 255, 240, 0.85);
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 6px rgba(0, 0, 0, 0.1);
  /* Priority colors */
  --color-priority-1: #ef4444;
  --color-priority-1-light: #fee2e2;
  --color-priority-1-text: #dc2626;
  --color-priority-2: #f97316;
  --color-priority-2-light: #fff7ed;
  --color-priority-2-text: #ea580c;
  --color-priority-3: #eab308;
  --color-priority-3-light: #fef9c3;
  --color-priority-3-text: #a16207;
  --color-priority-4: #9ca3af;
  --color-priority-4-light: #f3f4f6;
  --color-priority-4-text: #4b5563;
}
`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themes, setThemes] = useState<ThemeInfo[]>([]);
  const [currentTheme, setCurrentTheme] = useState<string>("default.css");
  const [loading, setLoading] = useState(true);

  // 注入主题样式到页面
  const injectTheme = useCallback(async (filename: string) => {
    const result = await window.electronAPI!.loadTheme(filename);
    if (result.success && result.data) {
      // 移除旧的用户自定义主题
      const oldStyle = document.getElementById("user-theme");
      if (oldStyle) oldStyle.remove();

      // 确保默认 CSS 变量存在（只创建一次）
      let defaultStyle = document.getElementById("default-vars");
      if (!defaultStyle) {
        defaultStyle = document.createElement("style");
        defaultStyle.id = "default-vars";
        defaultStyle.textContent = DEFAULT_CSS_VARIABLES;
        document.head.appendChild(defaultStyle);
      }

      // 检查主题中缺失的变量
      const allVars = [
        // Priority colors
        '--color-priority-1', '--color-priority-1-light', '--color-priority-1-text',
        '--color-priority-2', '--color-priority-2-light', '--color-priority-2-text',
        '--color-priority-3', '--color-priority-3-light', '--color-priority-3-text',
        '--color-priority-4', '--color-priority-4-light', '--color-priority-4-text',
        // Night hours
        '--color-night', '--color-stars',
      ];
      const themeContent = result.data;
      const missingVars = allVars.filter(v => !themeContent.includes(v));
      if (missingVars.length > 0) {
        console.warn(`[Theme] Missing CSS variables in "${filename}", using defaults:`, missingVars);
      }

      // 注入主题（覆盖默认值）
      const style = document.createElement("style");
      style.id = "user-theme";
      style.textContent = themeContent;
      document.head.appendChild(style);
    }
  }, []);

  // 初始化加载主题列表
  useEffect(() => {
    const init = async () => {
      if (!window.electronAPI) {
        setLoading(false);
        return;
      }
      const result = await window.electronAPI.getThemes();
      if (result.success) {
        setThemes(result.data);
      }

      // 恢复保存的主题
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        setCurrentTheme(saved);
        await injectTheme(saved);
      } else {
        // 默认使用 default.css
        setCurrentTheme("default.css");
        await injectTheme("default.css");
      }
      setLoading(false);
    };
    init();
  }, [injectTheme]);

  // 切换主题
  const switchTheme = useCallback(async (filename: string) => {
    setCurrentTheme(filename);
    localStorage.setItem(THEME_STORAGE_KEY, filename);
    await injectTheme(filename);
  }, [injectTheme]);

  return (
    <ThemeContext.Provider value={{ themes, currentTheme, loading, switchTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
