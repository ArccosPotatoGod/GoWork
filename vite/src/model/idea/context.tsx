import {
  useReducer,
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  ReactNode,
} from "react";
import { Idea, IdeaAction } from "../../model/types";

export const IdeaListContext = createContext<{
  ideas: Idea[];
  reload: () => Promise<void>;
  isLoading: boolean;
}>({
  ideas: [],
  reload: async () => {},
  isLoading: true,
});

export const IdeaDispatchContext = createContext<{
  dispatch: React.Dispatch<IdeaAction>;
}>({
  dispatch: () => {},
});

export const reduceIdeas = (state: Idea[], action: IdeaAction): Idea[] => {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter((i) => i.id !== action.payload);
    case "UPDATE":
      return state.map((i) =>
        i.id === action.payload.id ? { ...i, ...action.payload } : i
      );
    case "TOGGLE_IDEA":
      return state.map((i) =>
        i.id === action.payload ? { ...i, completed: !i.completed } : i
      );
    case "LOAD":
      return action.payload;
    default:
      return state;
  }
};

const STORAGE_KEY = "todolist-ideas";

interface IdeaListProviderProps {
  children: ReactNode;
}

export function IdeaListProvider({ children }: IdeaListProviderProps) {
  const [ideas, dispatch] = useReducer(reduceIdeas, []);
  const [isLoading, setIsLoading] = useState(true);

  const parseIdeaDates = (data: Idea[]): Idea[] => {
    return data.map((idea) => {
      const parsed = { ...idea };
      if (typeof parsed.createdDate === "string")
        parsed.createdDate = new Date(parsed.createdDate);
      return parsed;
    });
  };

  const loadData = async (): Promise<Idea[] | null> => {
    if (window.electronAPI?.loadIdeas) {
      const result = await window.electronAPI.loadIdeas();
      if (result.success && result.data.length > 0)
        return parseIdeaDates(result.data);
    } else {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (Array.isArray(data) && data.length > 0)
            return parseIdeaDates(data);
        } catch (e) {
          console.error("Failed to parse stored ideas:", e);
        }
      }
    }
    return null;
  };

  const saveData = async (data: Idea[]): Promise<void> => {
    if (window.electronAPI?.saveIdeas) {
      await window.electronAPI.saveIdeas(data);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  };

  useEffect(() => {
    const loadIdeas = async () => {
      const data = await loadData();
      if (data) dispatch({ type: "LOAD", payload: data });
      setIsLoading(false);
    };
    loadIdeas();
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    const data = await loadData();
    if (data) dispatch({ type: "LOAD", payload: data });
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    saveData(ideas);
  }, [ideas]);

  return (
    <IdeaListContext.Provider value={{ ideas, reload, isLoading }}>
      <IdeaDispatchContext.Provider value={{ dispatch }}>
        {children}
      </IdeaDispatchContext.Provider>
    </IdeaListContext.Provider>
  );
}

export const useIdeaList = () => useContext(IdeaListContext);
export const useIdeaDispatch = () => useContext(IdeaDispatchContext);
