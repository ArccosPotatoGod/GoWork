// 任务时间属性
export interface ShortTermTimeProps {
  dueDate: Date;
  expectedStartTime?: Date;
  expectedDuration: number;
  startTimeSet?: boolean;
}

export interface LongTermTimeProps {
  startDate: Date;
  endDate: Date;
}

export interface RepeatingTimeProps {
  repeatInterval: "daily" | "weekly" | "monthly";
  nextDueDate: Date;
}

export type TimeProps = ShortTermTimeProps | LongTermTimeProps | RepeatingTimeProps;

// 任务类型
export type MissionType = "shortterm" | "longterm" | "repeating";

// 任务
export interface Mission {
  parentId: string | null;
  class: string;
  id: string;
  title: string;
  description: string | null;
  createdDate: Date;
  type: MissionType;
  timeProps: TimeProps;
  subTasks: string[];
  completed: boolean;
}

// Redux-like action
export type MissionAction =
  | { type: "ADD"; payload: Mission }
  | { type: "REMOVE"; payload: string }
  | { type: "TOGGLE_MISSION"; payload: string }
  | { type: "UPDATE"; payload: Mission }
  | { type: "LOAD"; payload: Mission[] };

// Electron API
export interface ElectronAPI {
  saveMissions: (missions: Mission[]) => Promise<{ success: boolean; error?: string }>;
  loadMissions: () => Promise<{ success: boolean; data: Mission[]; error?: string }>;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  // 主题
  getThemes: () => Promise<{ success: boolean; data: ThemeInfo[]; error?: string }>;
  loadTheme: (filename: string) => Promise<{ success: boolean; data?: string; error?: string }>;
}

export interface ThemeInfo {
  filename: string;
  name: string;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};