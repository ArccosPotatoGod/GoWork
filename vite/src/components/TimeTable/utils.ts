import { Mission, ShortTermTimeProps, LongTermTimeProps } from "../../types";
import { formatDate, isSameDay, getLongtermProgress } from "../../utils/date";
export { formatDate, isSameDay, getLongtermProgress };

// 任务片段类型（用于跨天任务）
export interface TaskSegment {
  mission: Mission;
  date: Date; // 显示在该日期
  adjustedStartHour: number; // 调整后的开始小时
  adjustedStartMinute: number; // 调整后的开始分钟
  adjustedDuration: number; // 调整后的持续时间（分钟）
}

export const HOURS = Array.from({ length: 24 }, (_, i) => i);
// Must match --hour-height + 1 in CSS, as
// the hour cell has a 1px border-bottom
export const HOUR_HEIGHT = 41;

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

// 判断任务是否跨天（开始时间 + 持续时间 > 当天结束）
export const isCrossDayTask = (mission: Mission): boolean => {
  const tp = mission.timeProps as ShortTermTimeProps;
  if (!tp.expectedStartTime) return false;

  const startTime = new Date(tp.expectedStartTime);
  const startHour = startTime.getHours();
  const startMinute = startTime.getMinutes();
  const duration = tp.expectedDuration || 60;

  const endMinutes = startHour * 60 + startMinute + duration;
  return endMinutes > 24 * 60; // 超过24小时就是跨天
};

// 获取任务在指定日期的片段
export const getTaskSegmentsForDay = (
  mission: Mission,
  date: Date
): TaskSegment | null => {
  const tp = mission.timeProps as ShortTermTimeProps;
  if (!tp.expectedStartTime) return null;

  const startTime = new Date(tp.expectedStartTime);
  const startDate = new Date(startTime);
  startDate.setHours(0, 0, 0, 0);

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const duration = tp.expectedDuration || 60;
  const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
  const endMinutes = startMinutes + duration;

  // 任务不在这个日期
  const dayStartMinutes = 0;
  const dayEndMinutes = 24 * 60;

  // 计算任务在这个日期的片段
  if (startDate.getTime() === targetDate.getTime()) {
    // 任务开始日期就是目标日期
    if (endMinutes <= dayEndMinutes) {
      // 任务当天结束
      return {
        mission,
        date: targetDate,
        adjustedStartHour: Math.floor(startMinutes / 60),
        adjustedStartMinute: startMinutes % 60,
        adjustedDuration: duration,
      };
    } else {
      // 任务跨天到第二天
      const firstDayDuration = dayEndMinutes - startMinutes;
      return {
        mission,
        date: targetDate,
        adjustedStartHour: Math.floor(startMinutes / 60),
        adjustedStartMinute: startMinutes % 60,
        adjustedDuration: firstDayDuration,
      };
    }
  } else if (endMinutes > dayEndMinutes && startMinutes < dayEndMinutes) {
    // 任务从之前日期延续到目标日期（跨天任务的第二天或更后）
    const prevDayEndMinutes = endMinutes - dayEndMinutes; // 实际是第二天开始时的分钟数
    // 这里只处理延续到目标日期的情况
    // 计算目标日期的结束时间
    const targetEndMinutes = endMinutes - (startDate.getTime() < targetDate.getTime() ? 0 : 0);
    // 简化处理：如果任务延续到这个日期，它一定是从某个更早日期开始的
    // 我们需要找到这个任务在哪天开始，以及在哪天结束

    // 重新计算：找到任务开始的日期
    const taskStartDate = new Date(startDate);
    const taskEndDate = new Date(startTime);
    taskEndDate.setMinutes(taskEndDate.getMinutes() + duration);

    if (taskEndDate.getTime() > targetDate.getTime() && taskStartDate.getTime() <= targetDate.getTime()) {
      // 任务在目标日期有部分显示
      // 计算任务从哪天开始的
      let remainingDuration = duration;
      let currentDate = new Date(taskStartDate);
      while (currentDate.getTime() < targetDate.getTime()) {
        remainingDuration -= (24 * 60 - (currentDate.getTime() === startDate.getTime() ? startMinutes : 0));
        currentDate.setDate(currentDate.getDate() + 1);
        if (currentDate.getTime() === startDate.getTime()) {
          remainingDuration = duration;
        }
      }

      // 简化处理：如果任务在目标日期开始
      if (startDate.getTime() === targetDate.getTime()) {
        return null; // 已经处理过了
      }

      // 任务延续到目标日期
      return {
        mission,
        date: targetDate,
        adjustedStartHour: 0,
        adjustedStartMinute: 0,
        adjustedDuration: Math.min(remainingDuration, endMinutes - dayEndMinutes),
      };
    }
  }

  return null;
};

// 更简单的跨天任务处理：获取任务在某天的片段
export const getTaskForDay = (
  mission: Mission,
  date: Date
): { mission: Mission; startHour: number; startMinute: number; duration: number } | null => {
  const tp = mission.timeProps as ShortTermTimeProps;
  if (!tp.expectedStartTime) return null;

  const startTime = new Date(tp.expectedStartTime);
  const duration = tp.expectedDuration || 60;

  const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
  const endMinutes = startMinutes + duration;

  const startDate = new Date(startTime);
  startDate.setHours(0, 0, 0, 0);
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  // 任务不在这个日期范围内
  if (endMinutes <= 0 || startMinutes >= 24 * 60) return null;

  // 计算任务在该天的开始分钟数和持续时间
  let dayStartMinutes: number;
  let dayDuration: number;

  if (startDate.getTime() === targetDate.getTime()) {
    // 任务开始于该天
    if (endMinutes <= 24 * 60) {
      // 任务在该天结束
      dayStartMinutes = startMinutes;
      dayDuration = duration;
    } else {
      // 任务延续到第二天
      dayStartMinutes = startMinutes;
      dayDuration = 24 * 60 - startMinutes;
    }
  } else if (endMinutes > 24 * 60 && startMinutes < 24 * 60) {
    // 任务从前一天延续到该天
    const prevEndMinutes = endMinutes - 24 * 60; // 实际是第二天开始时的分钟数
    dayStartMinutes = 0;
    dayDuration = prevEndMinutes;
  } else {
    return null;
  }

  return {
    mission,
    startHour: Math.floor(dayStartMinutes / 60),
    startMinute: dayStartMinutes % 60,
    duration: dayDuration,
  };
};
