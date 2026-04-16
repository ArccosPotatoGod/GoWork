import {
  useReducer,
  createContext,
  useContext,
  useEffect,
  useRef,
  useCallback,
  useState,
  ReactNode,
} from "react";
import { Mission, MissionAction, ShortProps, LongProps } from "../../model/types";
import { updateMission } from "./service";

export const MissionListContext = createContext<{
  missions: Mission[];
  reload: () => Promise<void>;
  isLoading: boolean;
}>({
  missions: [],
  reload: async () => {},
  isLoading: true,
});

export const MissionDispatchContext = createContext<{
  dispatch: React.Dispatch<MissionAction>;
}>({
  dispatch: () => {},
});

export const reduceMissions = (
  state: Mission[],
  action: MissionAction
): Mission[] => {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter((m) => m.id !== action.payload);
    case "TOGGLE_MISSION":
      return state.map((m) =>
        m.id === action.payload ? { ...m, completed: !m.completed } : m
      );
    case "UPDATE":
      return state.map((m) =>
        m.id === action.payload.id ? { ...m, ...action.payload } : m
      );
    case "LOAD":
      return action.payload;
    default:
      return state;
  }
};

const STORAGE_KEY = "todolist-missions";

interface MissionListProviderProps {
  children: ReactNode;
}

export function MissionListProvider({ children }: MissionListProviderProps) {
  const [missions, dispatch] = useReducer(reduceMissions, []);
  const [isLoading, setIsLoading] = useState(true);
  const isInitialLoad = useRef(true);

  const parseMissionDates = (data: Mission[]): Mission[] => {
    return data.map((m) => {
      const parsed = { ...m } as Mission;
      if (parsed.priority === undefined) parsed.priority = 2;

      if ((m as any).class !== undefined && (m as any).categoryId === undefined) {
        parsed.categoryId = null;
        delete (m as any).class;
      }

      if (parsed.type === "shortterm") {
        const tp = parsed.timeProps as ShortProps;
        if ((m as any).parentId && tp.parentId === undefined)
          tp.parentId = (m as any).parentId;
        delete (m as any).parentId;
        delete (m as any).subTasks;
      } else if (parsed.type === "longterm") {
        const tp = parsed.timeProps as LongProps;
        if (!tp.subTasks) tp.subTasks = (m as any).subTasks || [];
        delete (m as any).parentId;
        delete (m as any).subTasks;
      }

      if (typeof parsed.createdDate === "string")
        parsed.createdDate = new Date(parsed.createdDate);

      if (parsed.type === "shortterm") {
        const tp = parsed.timeProps as ShortProps;
        if (typeof tp.dueDate === "string") tp.dueDate = new Date(tp.dueDate);
        if (tp.expectedStartTime && typeof tp.expectedStartTime === "string")
          tp.expectedStartTime = new Date(tp.expectedStartTime);
      } else if (parsed.type === "longterm") {
        const tp = parsed.timeProps as LongProps;
        if (typeof tp.startDate === "string")
          tp.startDate = new Date(tp.startDate);
        if (typeof tp.endDate === "string")
          tp.endDate = new Date(tp.endDate);
      }

      return parsed;
    });
  };

  const loadData = async (): Promise<Mission[] | null> => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadMissions();
      if (result.success && result.data.length > 0)
        return parseMissionDates(result.data);
    } else {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (Array.isArray(data) && data.length > 0)
            return parseMissionDates(data);
        } catch (e) {
          console.error("Failed to parse stored missions:", e);
        }
      }
    }
    return null;
  };

  const saveData = async (data: Mission[]): Promise<void> => {
    if (window.electronAPI) {
      await window.electronAPI.saveMissions(data);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  };

  useEffect(() => {
    const loadMissions = async () => {
      const data = await loadData();
      if (data) dispatch({ type: "LOAD", payload: data });
      setIsLoading(false);
    };
    loadMissions();
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    const data = await loadData();
    if (data) dispatch({ type: "LOAD", payload: data });
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    saveData(missions);
  }, [missions]);

  return (
    <MissionListContext.Provider value={{ missions, reload, isLoading }}>
      <MissionDispatchContext.Provider value={{ dispatch }}>
        {children}
      </MissionDispatchContext.Provider>
    </MissionListContext.Provider>
  );
}

export const useMissionList = () => useContext(MissionListContext);
export const useMissionDispatch = () => useContext(MissionDispatchContext);
