import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";
import { ThemeInfo } from "../../types";

interface ThemeContextValue {
  themes: ThemeInfo[];
  currentTheme: string;
  loading: boolean;
  switchTheme: (filename: string) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = "app-theme-filename";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themes, setThemes] = useState<ThemeInfo[]>([]);
  const [currentTheme, setCurrentTheme] = useState<string>("default.css");
  const [loading, setLoading] = useState(true);

  // 注入主题样式到页面
  const injectTheme = useCallback(async (filename: string) => {
    const result = await window.electronAPI.loadTheme(filename);
    if (result.success && result.data) {
      // 移除旧的用户自定义主题
      const oldStyle = document.getElementById("user-theme");
      if (oldStyle) oldStyle.remove();

      // 注入新主题
      const style = document.createElement("style");
      style.id = "user-theme";
      style.textContent = result.data;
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
