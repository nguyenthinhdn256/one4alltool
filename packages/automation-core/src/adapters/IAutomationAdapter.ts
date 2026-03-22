import type { Platform, Step } from "@one4all/shared-types";

export interface AdapterSessionOptions {
  headless: boolean;
  timeoutMs: number;
  artifactsDir: string;
}

export interface AdapterExecutionContext {
  step: Step;
  variables: Record<string, string>;
  signal?: AbortSignal;
}

export interface AdapterExecutionResult {
  outputs?: Record<string, unknown>;
  variables?: Record<string, string>;
}

export interface IAutomationAdapter {
  readonly platform: Platform;
  startSession(options: AdapterSessionOptions): Promise<void>;
  execute(
    executorKey: string,
    inputs: Record<string, unknown>,
    context: AdapterExecutionContext
  ): Promise<AdapterExecutionResult>;
  stop(): Promise<void>;
  dispose(): Promise<void>;
}
