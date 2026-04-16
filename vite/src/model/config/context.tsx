import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

export interface AppConfig {
  nightStart: number;
  nightEnd: number;
  closeBehavior?: "ask" | "minimize-to-tray" | "quit";
  hourHeight?: number;
}

const defaultConfig: AppConfig = {
  nightStart: 22,
  nightEnd: 6,
  closeBehavior: "ask",
  hourHeight: 41,
};

interface ConfigContextValue {
  config: AppConfig;
  updateConfig: (updates: Partial<AppConfig>) => Promise<void>;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (window.electronAPI) {
        const result = await window.electronAPI.loadConfig();
        if (result.success && result.data) {
          const loadedHourHeight = typeof result.data.hourHeight === "number" ? result.data.hourHeight : defaultConfig.hourHeight;
          setConfig({
            nightStart:
              typeof result.data.nightStart === "number"
                ? result.data.nightStart
                : defaultConfig.nightStart,
            nightEnd:
              typeof result.data.nightEnd === "number"
                ? result.data.nightEnd
                : defaultConfig.nightEnd,
            closeBehavior: result.data.closeBehavior ?? defaultConfig.closeBehavior,
            hourHeight: loadedHourHeight,
          });
          document.documentElement.style.setProperty("--hour-height", `${loadedHourHeight}px`);
        }
      }
      setLoading(false);
    };
    load();
  }, []);

  const updateConfig = useCallback(async (updates: Partial<AppConfig>) => {
    setConfig((prev) => {
      const newConfig = { ...prev, ...updates };
      if (window.electronAPI) {
        window.electronAPI.saveConfig(newConfig);
      }
      // Update CSS variable for hourHeight
      if (updates.hourHeight !== undefined) {
        document.documentElement.style.setProperty("--hour-height", `${updates.hourHeight}px`);
      }
      return newConfig;
    });
  }, []);

  return (
    <ConfigContext.Provider value={{ config, updateConfig, loading }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within ConfigProvider");
  }
  return context;
}
