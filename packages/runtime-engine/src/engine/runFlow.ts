import path from "node:path";
import { BrowserAutomationAdapter } from "@one4all/browser-adapter";
import { validateProject } from "@one4all/flow-schema";
import { nowIso, type RunStatus, type Step } from "@one4all/shared-types";
import type { IAutomationAdapter } from "@one4all/automation-core";
import { emitLog, emitStepStatus } from "./runState";
import { dispatchStep } from "./stepDispatcher";
import type { RunContext, RunFlowOptions } from "../types";

function shouldUseBrowserAdapter(steps: Step[]): boolean {
  return steps.some((step) => step.platform === "browser" && step.enabled);
}

function buildArtifactsDir(projectPath: string | undefined, configuredArtifactsDir: string): string {
  if (!projectPath) {
    return configuredArtifactsDir;
  }

  return path.resolve(path.dirname(projectPath), configuredArtifactsDir);
}

export async function runFlow(options: RunFlowOptions): Promise<RunStatus> {
  emitLog(options.emit, options.runId, "runFlow() invoked", "info", undefined, {
    projectName: options.project.metadata.name,
    startStepId: options.startStepId,
    stepCount: options.project.flow.steps.length,
    filePath: options.filePath
  });

  const validation = validateProject(options.project);
  if (!validation.success) {
    options.emit({ type: "run:status", runId: options.runId, status: "failed" });
    options.emit({
      type: "log",
      runId: options.runId,
      entry: {
        id: `log-${Date.now()}`,
        timestamp: nowIso(),
        level: "error",
        message: "Project validation failed",
        detail: validation.error.flatten()
      }
    });
    options.emit({ type: "run:end", runId: options.runId, status: "failed", finishedAt: nowIso() });
    return "failed";
  }

  const steps = options.project.flow.steps;
  const startIndex = options.startStepId ? Math.max(steps.findIndex((step) => step.id === options.startStepId), 0) : 0;
  const runContext: RunContext = {
    runId: options.runId,
    project: validation.data,
    variables: Object.fromEntries(validation.data.variables.map((item) => [item.name, item.value])),
    signal: options.signal,
    emit: options.emit,
    filePath: options.filePath,
    artifactsDir: buildArtifactsDir(options.filePath, validation.data.settings.runtime.artifactsDir),
    status: "running"
  };

  emitLog(options.emit, options.runId, "Project validation passed", "info", undefined, {
    artifactsDir: runContext.artifactsDir,
    variables: Object.keys(runContext.variables),
    headless: validation.data.settings.browser.headless,
    timeoutMs: validation.data.settings.browser.timeoutMs,
    startIndex
  });

  let adapter: IAutomationAdapter | undefined;
  if (shouldUseBrowserAdapter(steps.slice(startIndex))) {
    emitLog(options.emit, options.runId, "Initializing browser adapter", "info", undefined, {
      artifactsDir: runContext.artifactsDir
    });

    adapter = new BrowserAutomationAdapter();
    await adapter.startSession({
      headless: validation.data.settings.browser.headless,
      timeoutMs: validation.data.settings.browser.timeoutMs,
      artifactsDir: runContext.artifactsDir
    });

    emitLog(options.emit, options.runId, "Browser adapter session started");
  } else {
    emitLog(options.emit, options.runId, "No browser adapter required for this run");
  }

  options.emit({ type: "run:start", runId: options.runId, startedAt: nowIso() });
  options.emit({ type: "run:status", runId: options.runId, status: "running" });
  emitLog(options.emit, options.runId, "Run started");

  let finalStatus: RunStatus = "success";

  try {
    for (let index = startIndex; index < steps.length; index += 1) {
      const step = steps[index];

      emitLog(options.emit, options.runId, "Preparing step execution", "info", step.id, {
        index,
        stepId: step.id,
        label: step.label,
        commandId: step.commandId,
        enabled: step.enabled,
        continueOnError: step.continueOnError,
        retryAttempts: step.retryPolicy.attempts,
        retryDelayMs: step.retryPolicy.delayMs
      });

      if (options.signal?.aborted) {
        finalStatus = "stopped";
        emitLog(options.emit, options.runId, "Run stopped by user", "warn");
        break;
      }

      if (!step.enabled) {
        emitStepStatus(options.emit, options.runId, step.id, "skipped", "Step disabled");
        emitLog(options.emit, options.runId, "Skipping disabled step", "warn", step.id);
        continue;
      }

      emitStepStatus(options.emit, options.runId, step.id, "running");
      emitLog(options.emit, options.runId, `Running step: ${step.label}`, "info", step.id);

      const attempts = Math.max(1, step.retryPolicy.attempts);

      try {
        let lastError: unknown;

        for (let attempt = 1; attempt <= attempts; attempt += 1) {
          try {
            emitLog(options.emit, options.runId, `Dispatching attempt ${attempt}/${attempts}`, "info", step.id);
            const result = await dispatchStep(step, adapter, runContext);
            if (result.outputs) {
              emitLog(options.emit, options.runId, "Step completed", "info", step.id, result.outputs);
            } else {
              emitLog(options.emit, options.runId, "Step completed", "info", step.id);
            }
            emitStepStatus(options.emit, options.runId, step.id, "success");
            lastError = undefined;
            break;
          } catch (error) {
            lastError = error;
            emitLog(
              options.emit,
              options.runId,
              `Attempt ${attempt}/${attempts} failed`,
              "error",
              step.id,
              error instanceof Error ? { message: error.message, stack: error.stack } : error
            );

            if (attempt < attempts && step.retryPolicy.delayMs > 0) {
              emitLog(options.emit, options.runId, "Waiting before retry", "warn", step.id, {
                delayMs: step.retryPolicy.delayMs
              });
              await new Promise((resolve) => setTimeout(resolve, step.retryPolicy.delayMs));
            }
          }
        }

        if (lastError) {
          throw lastError;
        }
      } catch (error) {
        emitStepStatus(options.emit, options.runId, step.id, "failed", error instanceof Error ? error.message : "Unknown error");
        if (!step.continueOnError) {
          finalStatus = "failed";
          throw error;
        }

        emitLog(
          options.emit,
          options.runId,
          "Continuing after step failure due to continueOnError=true",
          "warn",
          step.id
        );
      }
    }
  } catch (error) {
    if (finalStatus !== "stopped") {
      finalStatus = "failed";
      emitLog(
        options.emit,
        options.runId,
        error instanceof Error ? error.message : "Run failed with unknown error",
        "error",
        undefined,
        error instanceof Error ? { stack: error.stack } : error
      );
    }
  } finally {
    emitLog(options.emit, options.runId, "Disposing adapter");
    await adapter?.dispose();
  }

  options.emit({ type: "run:status", runId: options.runId, status: finalStatus });
  options.emit({ type: "run:end", runId: options.runId, status: finalStatus, finishedAt: nowIso() });
  emitLog(options.emit, options.runId, `Run finished with status: ${finalStatus}`);
  return finalStatus;
}
