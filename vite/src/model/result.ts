export type ServiceResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface ValidationWarning {
  type: "DURATION_VS_DEADLINE" | "DEADLINE_EXCEEDS_PARENT";
  message: string;
}
