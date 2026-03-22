import type { Project, RuntimeEvent, RunStatus } from "@one4all/shared-types";

export interface RunFlowOptions {
  runId: string;
  project: Project;
  startStepId?: string;
  filePath?: string;
  signal?: AbortSignal;
  emit: (event: RuntimeEvent) => void;
}

export interface RunContext {
  runId: string;
  project: Project;
  variables: Record<string, string>;
  signal?: AbortSignal;
  emit: (event: RuntimeEvent) => void;
  filePath?: string;
  artifactsDir: string;
  status: RunStatus;
}
