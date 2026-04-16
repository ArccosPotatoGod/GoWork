import { Mission, ShortProps, LongProps } from "../../model/types";
import { ValidationWarning } from "../result";

export interface UpdateMissionInput {
  mission: Mission;
  timeProps: ShortProps | LongProps;
}

export type UpdateMissionResult =
  | { ok: true; data: Mission; warnings?: ValidationWarning[] }
  | { ok: false; error: string };

/**
 * Validates and updates a shortterm mission.
 * Checks:
 *   1. expectedStartTime + duration vs dueDate
 *   2. subtask dueDate vs parent longterm endDate
 */
export function updateMission(
  missions: Mission[],
  updated: Mission
): UpdateMissionResult {
  const warnings: ValidationWarning[] = [];

  if (updated.type === "shortterm") {
    const tp = updated.timeProps as ShortProps;

    // Check 1: expectedStartTime + duration vs dueDate
    if (tp.expectedStartTime) {
      const expectedEndTime = new Date(
        tp.expectedStartTime.getTime() + tp.expectedDuration * 60 * 1000
      );
      if (expectedEndTime > tp.dueDate) {
        const adjustedDueDate = new Date(expectedEndTime.getTime() + 60 * 60 * 1000);
        tp.dueDate = adjustedDueDate;
        warnings.push({
          type: "DURATION_VS_DEADLINE",
          message: `预计完成时间晚于截止日期，已自动将截止日期延后1小时至 ${formatDateTime(adjustedDueDate)}`,
        });
      }
    }

    // Check 2: subtask dueDate vs parent endDate
    const parentId = tp.parentId;
    if (parentId) {
      const parent = missions.find((m) => m.id === parentId);
      if (parent && parent.type === "longterm") {
        const parentEndDate = (parent.timeProps as LongProps).endDate;
        if (tp.dueDate > parentEndDate) {
          (parent.timeProps as LongProps).endDate = tp.dueDate;
          warnings.push({
            type: "DEADLINE_EXCEEDS_PARENT",
            message: `子任务截止日期超出父任务范围，已自动将父任务结束日期延长至 ${formatDateTime(tp.dueDate)}`,
          });
        }
      }
    }
  }

  return { ok: true, data: updated, warnings };
}

function formatDateTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
