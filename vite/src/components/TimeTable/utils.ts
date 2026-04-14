import { Mission, ShortTermTimeProps, LongTermTimeProps } from "../../types";

export const HOURS = Array.from({ length: 24 }, (_, i) => i);
// Must match --hour-height + 1 in CSS, as
// the hour cell has a 1px border-bottom
export const HOUR_HEIGHT = 41;

export const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const getWeekDates = (startDate: Date): Date[] => {
  const dates: Date[] = [];
  const start = new Date(startDate);
  start.setDate(start.getDate() - start.getDay() + 1);
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
};

export const getDateKey = (date: Date): string => {
  return formatDate(date);
};

export const isSameDay = (date1: Date | null | undefined, date2: Date | null | undefined): boolean => {
  if (!date1 || !date2) return false;
  return getDateKey(date1) === getDateKey(date2);
};

export const getDayName = (date: Date): string => {
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return days[date.getDay()];
};

export const getWeekLabel = (weekDates: Date[]): string => {
  if (!weekDates || weekDates.length === 0) return "";
  const first = weekDates[0];
  const last = weekDates[6];
  const firstMonth = first.getMonth() + 1;
  const lastMonth = last.getMonth() + 1;
  if (firstMonth === lastMonth) {
    return `${first.getFullYear()}年${firstMonth}月`;
  }
  return `${first.getFullYear()}年${firstMonth}月 - ${lastMonth}月`;
};

// 30分钟吸附
export const snapToHalfHour = (minute: number): number => {
  if (minute <= 7) return 0;
  if (minute >= 53) return 60;
  if (minute >= 23 && minute <= 37) return 30;
  return -1;
};

// 计算任务在时间轴上的样式
export const getTaskStyle = (mission: Mission): { top: string; height: string } => {
  const tp = mission.timeProps as ShortTermTimeProps;
  const expectedStartTime = tp.expectedStartTime ? new Date(tp.expectedStartTime) : new Date();
  const startHour = expectedStartTime.getHours();
  const startMinute = expectedStartTime.getMinutes();
  const duration = tp.expectedDuration || 60;

  const PX_PER_MINUTE = HOUR_HEIGHT / 60;
  const top = (startHour * 60 + startMinute) * PX_PER_MINUTE;
  const height = Math.max(duration * PX_PER_MINUTE, 20);

  return { top: `${top}px`, height: `${height}px` };
};

// 检查是否是今天
export const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

// 获取长期任务进度
export const getLongtermProgress = (mission: Mission): number => {
  const tp = mission.timeProps as LongTermTimeProps;
  const now = new Date();
  const start = new Date(tp.startDate);
  const end = new Date(tp.endDate);
  if (now < start) return 0;
  if (now >= end) return 100;
  return Math.round(((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100);
};