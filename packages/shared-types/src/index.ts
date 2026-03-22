export type Platform = "browser" | "mobile";

export type RunStatus = "idle" | "pending" | "running" | "success" | "failed" | "stopped";
export type StepExecutionStatus = "pending" | "running" | "success" | "failed" | "skipped";
export type LogLevel = "info" | "warn" | "error";

export interface RetryPolicy {
  attempts: number;
  delayMs: number;
}

export interface Step {
  id: string;
  command: string;
  label: string;
  platform: Platform;
  enabled: boolean;
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
  timeoutMs: number;
  retryPolicy: RetryPolicy;
  continueOnError: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FlowMetadata {
  id: string;
  name: string;
  description: string;
}

export interface Flow {
  metadata: FlowMetadata;
  steps: Step[];
}

export interface VariableDefinition {
  name: string;
  value: string;
  source?: string;
}

export interface BrowserProjectSettings {
  headless: boolean;
  timeoutMs: number;
}

export interface RuntimeProjectSettings {
  artifactsDir: string;
}

export interface ProjectSettings {
  browser: BrowserProjectSettings;
  runtime: RuntimeProjectSettings;
}

export interface RunHistoryItem {
  id: string;
  startedAt: string;
  finishedAt?: string;
  status: RunStatus;
}

export interface ProjectMetadata {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  version: string;
  metadata: ProjectMetadata;
  flow: Flow;
  variables: VariableDefinition[];
  settings: ProjectSettings;
  runHistory: RunHistoryItem[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  stepId?: string;
  message: string;
  detail?: unknown;
}

export interface StepStatusPayload {
  stepId: string;
  status: StepExecutionStatus;
  message?: string;
}

export type RuntimeEvent =
  | { type: "run:start"; runId: string; startedAt: string }
  | { type: "run:status"; runId: string; status: RunStatus }
  | { type: "step:status"; runId: string; payload: StepStatusPayload }
  | { type: "log"; runId: string; entry: LogEntry }
  | { type: "variable:set"; runId: string; name: string; value: string }
  | { type: "run:end"; runId: string; status: RunStatus; finishedAt: string };

export interface ProjectFilePayload {
  project: Project;
  filePath?: string;
}

export interface FlowRunRequest {
  project: Project;
  startStepId?: string;
  filePath?: string;
}

export interface FlowRunResponse {
  runId: string;
}

export const DEFAULT_VERSION = "0.1.0";

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function defaultRetryPolicy(): RetryPolicy {
  return { attempts: 1, delayMs: 0 };
}

export function defaultProjectSettings(): ProjectSettings {
  return {
    browser: {
      headless: false,
      timeoutMs: 15000
    },
    runtime: {
      artifactsDir: "artifacts"
    }
  };
}

export function createEmptyProject(name = "Untitled Project"): Project {
  const timestamp = nowIso();
  return {
    version: DEFAULT_VERSION,
    metadata: {
      id: generateId("project"),
      name,
      description: "",
      createdAt: timestamp,
      updatedAt: timestamp
    },
    flow: {
      metadata: {
        id: generateId("flow"),
        name: "Main Flow",
        description: ""
      },
      steps: []
    },
    variables: [],
    settings: defaultProjectSettings(),
    runHistory: []
  };
}
