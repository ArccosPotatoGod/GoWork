import { useReducer, createContext, useContext, useEffect, useCallback, useState, ReactNode } from "react";
import { Category, CategoryAction } from "../../types";

export const CategoryListContext = createContext<{ categories: Category[]; reload: () => Promise<void>; isLoading: boolean }>({
  categories: [],
  reload: async () => {},
  isLoading: true,
});

export const CategoryDispatchContext = createContext<{ dispatch: React.Dispatch<CategoryAction> }>({
  dispatch: () => {},
});

export const reduceCategories = (state: Category[], action: CategoryAction): Category[] => {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter((cat) => cat.id !== action.payload);
    case "UPDATE":
      return state.map((cat) =>
        cat.id === action.payload.id ? { ...cat, ...action.payload } : cat
      );
    case "LOAD":
      return action.payload;
    default:
      return state;
  }
};

const STORAGE_KEY = "todolist-categories";

interface CategoryListProviderProps {
  children: ReactNode;
}

export function CategoryListProvider({ children }: CategoryListProviderProps) {
  const [categories, dispatch] = useReducer(reduceCategories, []);
  const [isLoading, setIsLoading] = useState(true);

  // Load categories
  const loadData = async (): Promise<Category[] | null> => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadCategories();
      if (result.success && result.data.length > 0) {
        return result.data;
      }
    } else {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (Array.isArray(data) && data.length > 0) {
            return data;
          }
        } catch (e) {
          console.error("Failed to parse stored categories:", e);
        }
      }
    }
    return null;
  };

  // Save categories
  const saveData = async (data: Category[]): Promise<void> => {
    if (window.electronAPI) {
      await window.electronAPI.saveCategories(data);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  };

  // Load on mount
  useEffect(() => {
    const loadCategories = async () => {
      const data = await loadData();
      if (data) {
        dispatch({ type: "LOAD", payload: data });
      }
      setIsLoading(false);
    };
    loadCategories();
  }, []);

  // Reload function
  const reload = useCallback(async () => {
    setIsLoading(true);
    const data = await loadData();
    if (data) {
      dispatch({ type: "LOAD", payload: data });
    }
    setIsLoading(false);
  }, []);

  // Save on change
  useEffect(() => {
    if (isLoading) return;
    saveData(categories);
  }, [categories]);

  return (
    <CategoryListContext.Provider value={{ categories, reload, isLoading }}>
      <CategoryDispatchContext.Provider value={{ dispatch }}>
        {children}
      </CategoryDispatchContext.Provider>
    </CategoryListContext.Provider>
  );
}

export const useCategoryList = () => {
  return useContext(CategoryListContext);
};

export const useCategoryDispatch = () => {
  return useContext(CategoryDispatchContext);
};
