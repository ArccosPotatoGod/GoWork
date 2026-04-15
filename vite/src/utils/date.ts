export const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Format date for datetime-local input (YYYY-MM-DDTHH:mm)
export const formatDateTime = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const timeStr = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return `${dateStr}T${timeStr}`;
};

export const formatShortDate = (date: Date | string | null | undefined): string => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

export const parseDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  // 如果是日期字符串（YYYY-MM-DD格式，无时间部分），自动设为当天 23:59
  // 以符合"最小分度是分钟"的约定
  if (!dateStr.includes("T")) {
    date.setHours(23, 59, 0, 0);
  }
  return date;
};

export const isSameDay = (date1: Date | null | undefined, date2: Date | null | undefined): boolean => {
  if (!date1 || !date2) return false;
  return formatDate(date1) === formatDate(date2);
};

export const getLongtermProgress = (startDate: Date, endDate: Date): number => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (now < start) return 0;
  if (now >= end) return 100;
  return Math.round(
    ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100
  );
};
