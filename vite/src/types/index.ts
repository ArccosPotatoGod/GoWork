// ============================================================
// 优先级定义（Priority）
// ============================================================
// 排序规则（从高到低）：
//   1. 重要且紧急 (priority: 1) — 需要立即处理
//   2. 重要但不紧急 (priority: 2) — 需要规划处理
//   3. 紧急但不重要 (priority: 3) — 尽快处理但不需长期关注
//   4. 不重要不紧急 (priority: 4) — 可延后或忽略
//
// 用途：在需要按优先级排序的场景以此为依据（数值越小优先级越高）
// ============================================================
export type Priority = 1 | 2 | 3 | 4;

// ============================================================
// 任务类别定义（Category）
// ============================================================
// 任务类别包含名称、emoji图标和唯一ID
// 默认类别（categoryId 为 null）不在类别列表中存储，用于：
//   1. 创建任务时的默认选择
//   2. 防止因 UUID 错误导致的程序崩溃
// ============================================================
export interface Category {
  id: string;
  name: string;
  emoji: string;
}

// 默认类别 ID（表示使用默认分类）
export const DEFAULT_CATEGORY_ID = null;

// ============================================================
// 任务时间属性说明
// ============================================================
// 注意：所有 Date 类型的时间属性精确到分钟（不是天）
// 例如：dueDate 为 2024-04-20T15:30:00 表示 4月20日 15:30
// ============================================================

// 任务时间属性
// ShortProps: 短期任务属性，parentId 表示该任务的父任务（如果有的话）
export interface ShortProps {
  parentId?: string | null;
  dueDate: Date;
  expectedStartTime?: Date;
  expectedDuration: number;
  startTimeSet?: boolean;
}

// LongProps: 长期任务属性，subTasks 存储子任务ID列表
export interface LongProps {
  startDate: Date;
  endDate: Date;
  subTasks: string[];
}

// RepeatingProps: 重复任务属性，repeatInterval 表示重复周期
export interface RepeatingProps {
  repeatInterval: "daily" | "weekly" | "monthly";
  nextDueDate: Date;
}

export type TimeProps = ShortProps | LongProps | RepeatingProps;

// 任务类型
export type MissionType = "shortterm" | "longterm" | "repeating";

// 任务
export interface Mission {
  categoryId: string | null;  // 类别 ID，null 表示默认类别
  id: string;
  title: string;
  description: string | null;
  createdDate: Date;
  type: MissionType;
  timeProps: TimeProps;
  completed: boolean;
  priority: Priority;
}

// Redux-like action
export type MissionAction =
  | { type: "ADD"; payload: Mission }
  | { type: "REMOVE"; payload: string }
  | { type: "TOGGLE_MISSION"; payload: string }
  | { type: "UPDATE"; payload: Mission }
  | { type: "LOAD"; payload: Mission[] };

// Category action
export type CategoryAction =
  | { type: "ADD"; payload: Category }
  | { type: "REMOVE"; payload: string }
  | { type: "UPDATE"; payload: Category }
  | { type: "LOAD"; payload: Category[] };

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
  saveTheme: (filename: string, content: string) => Promise<{ success: boolean; error?: string }>;
  deleteTheme: (filename: string) => Promise<{ success: boolean; error?: string }>;
  // 获取版本号
  getVersion: () => Promise<string>;
  // 任务类别
  saveCategories: (categories: Category[]) => Promise<{ success: boolean; error?: string }>;
  loadCategories: () => Promise<{ success: boolean; data: Category[]; error?: string }>;
  // 应用配置
  saveConfig: (config: AppConfig) => Promise<{ success: boolean; error?: string }>;
  loadConfig: () => Promise<{ success: boolean; data: AppConfig | null; error?: string }>;
}

export interface AppConfig {
  nightStart?: number;
  nightEnd?: number;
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