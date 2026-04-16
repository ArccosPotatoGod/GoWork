import { Mission, ShortProps } from "../../model/types";
import { formatDate, isSameDay, getLongtermProgress } from "../../model/utils/date";
export { formatDate, isSameDay, getLongtermProgress };

export const HOURS = Array.from({ length: 24 }, (_, i) => i);
// Uses CSS variable --hour-height (default 41), fallback to config or 41
export const getHourHeight = (): number => {
  const style = getComputedStyle(document.documentElement);
  const cssVal = style.getPropertyValue("--hour-height").trim();
  if (cssVal) {
    const parsed = parseInt(cssVal.replace("px", ""), 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 41;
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

// 检查是否是今天
export const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

// 获取任务在某天的片段（用于跨天任务分割显示）
export const getTaskForDay = (
  mission: Mission,
  date: Date
): { mission: Mission; startHour: number; startMinute: number; duration: number } | null => {
  const tp = mission.timeProps as ShortProps;
  if (!tp.expectedStartTime) return null;

  const startTime = new Date(tp.expectedStartTime);
  const duration = tp.expectedDuration || 60;

  // 任务实际结束时间
  const endTime = new Date(startTime);
  endTime.setMinutes(endTime.getMinutes() + duration);

  // 目标日期的开始和结束（0点）
  const targetDateStart = new Date(date);
  targetDateStart.setHours(0, 0, 0, 0);
  const targetDateEnd = new Date(targetDateStart);
  targetDateEnd.setDate(targetDateEnd.getDate() + 1); // 下一天0点

  // 计算任务在该天的片段
  // 任务开始时间在目标日期结束时，不显示
  if (startTime >= targetDateEnd) return null;
  // 任务结束时间在目标日期开始时，不显示
  if (endTime <= targetDateStart) return null;

  // 计算在该天显示的开始时间和持续时间
  const segmentStart = startTime > targetDateStart ? startTime : targetDateStart;
  const segmentEnd = endTime < targetDateEnd ? endTime : targetDateEnd;

  // 转换为分钟
  const startMinutes = segmentStart.getHours() * 60 + segmentStart.getMinutes();
  // segmentEnd如果是恰好 midnight (00:00)，getHours() 返回 0 而不是 24
  const endMinutes = segmentEnd.getTime() === targetDateEnd.getTime()
    ? 24 * 60
    : segmentEnd.getHours() * 60 + segmentEnd.getMinutes();
  const dayDuration = endMinutes - startMinutes;

  return {
    mission,
    startHour: Math.floor(startMinutes / 60),
    startMinute: startMinutes % 60,
    duration: dayDuration,
  };
};
