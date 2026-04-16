import { Mission, ShortProps } from "../../model/types";
export { parseDate, formatDateTime } from "../../model/utils/date";

export const generateId = (): string => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

export const isScheduled = (mission: Mission): boolean => {
  return mission.type === "shortterm" && (mission.timeProps as ShortProps).startTimeSet === true;
};
