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

export function MissionListProvider ({ children }) {
  const [missions, dispatch] = useReducer(reduceMissions, initialMissions);
  const isInitialLoad = useRef(true);

  // 加载数据
  useEffect(() => {
    const loadMissions = async () => {
      if (window.electronAPI) {
        const result = await window.electronAPI.loadMissions();
        if (result.success && result.data.length > 0) {
          dispatch({ type: "LOAD", payload: result.data });
        }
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
    const saveMissions = async () => {
      if (window.electronAPI) {
        await window.electronAPI.saveMissions(missions);
      }
    };
    saveMissions();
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