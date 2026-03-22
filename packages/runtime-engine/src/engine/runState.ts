import { generateId, nowIso, type LogEntry, type RuntimeEvent, type StepExecutionStatus } from "@one4all/shared-types";

export function emitLog(
  emit: (event: RuntimeEvent) => void,
  runId: string,
  message: string,
  level: LogEntry["level"] = "info",
  stepId?: string,
  detail?: unknown
): void {
  emit({
    type: "log",
    runId,
    entry: {
      id: generateId("log"),
      timestamp: nowIso(),
      level,
      stepId,
      message,
      detail
    }
  });
}

export function emitStepStatus(
  emit: (event: RuntimeEvent) => void,
  runId: string,
  stepId: string,
  status: StepExecutionStatus,
  message?: string
): void {
  emit({
    type: "step:status",
    runId,
    payload: {
      stepId,
      status,
      message
    }
  });
}
