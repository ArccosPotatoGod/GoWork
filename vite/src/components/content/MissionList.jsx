import { useReducer, createContext, useContext, useEffect, useRef } from "react";

export const MissionListContext = createContext({
  missions: [],
});

export const MissionDispatchContext = createContext({
  dispatch: () => {},
});

export const reduceMissions = (state, action) => {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter(mission => mission.id !== action.payload);
    case "TOGGLE_MISSION":
      return state.map(mission =>
        mission.id === action.payload ? { ...mission, completed: !mission.completed } : mission
      );
    case "UPDATE":
      return state.map(mission =>
        mission.id === action.payload.id ? { ...mission, ...action.payload } : mission
      );
    case "LOAD":
      return action.payload;
    default:
      return state;
  }
}

export const initialMissions = [];

const STORAGE_KEY = 'todolist-missions';

export function MissionListProvider ({ children }) {
  const [missions, dispatch] = useReducer(reduceMissions, initialMissions);
  const isInitialLoad = useRef(true);

  // 统一的数据加载函数
  const loadData = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadMissions();
      if (result.success && result.data.length > 0) {
        return result.data;
      }
    } else {
      // Web 端使用 localStorage
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (Array.isArray(data) && data.length > 0) {
            return data;
          }
        } catch (e) {
          console.error('Failed to parse stored missions:', e);
        }
      }
    }
    return null;
  };

  // 统一的数据保存函数
  const saveData = async (data) => {
    if (window.electronAPI) {
      await window.electronAPI.saveMissions(data);
    } else {
      // Web 端使用 localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  };

  // 加载数据
  useEffect(() => {
    const loadMissions = async () => {
      const data = await loadData();
      if (data) {
        dispatch({ type: "LOAD", payload: data });
      }
    };
    loadMissions();
  }, []);

  // 保存数据（当 missions 变化时）
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    saveData(missions);
  }, [missions]);

  return (
    <MissionListContext value={{ missions }}>
      <MissionDispatchContext value={{ dispatch }}>
        {children}
      </MissionDispatchContext>
    </MissionListContext>
  );
};

export const useMissionList = () => {
  return useContext(MissionListContext);
};

export const useMissionDispatch = () => {
  return useContext(MissionDispatchContext);
};