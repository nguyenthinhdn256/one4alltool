import { ipcMain, type BrowserWindow } from "electron";
import { generateId, type FlowRunRequest, type RuntimeEvent } from "@one4all/shared-types";
import { runFlow } from "@one4all/runtime-engine";
import { logMain, serializeError } from "../logger";

const RUNTIME_CHANNELS = ["runtime:run", "runtime:stop"] as const;

let activeAbortController: AbortController | null = null;

function summarizeRequest(request: FlowRunRequest): Record<string, unknown> {
  return {
    projectName: request.project.metadata.name,
    stepCount: request.project.flow.steps.length,
    startStepId: request.startStepId,
    filePath: request.filePath
  };
}

function summarizeEvent(event: RuntimeEvent): Record<string, unknown> {
  switch (event.type) {
    case "run:start":
    case "run:end":
    case "run:status":
      return event;
    case "step:status":
      return event.payload;
    case "variable:set":
      return { name: event.name, value: event.value };
    case "log":
      return {
        level: event.entry.level,
        message: event.entry.message,
        stepId: event.entry.stepId
      };
    default:
      return { type: "unknown-event" };
  }
}

export function registerRuntimeIpc(window: BrowserWindow): void {
  RUNTIME_CHANNELS.forEach((channel) => ipcMain.removeHandler(channel));
  logMain("ipc:runtime", "registerRuntimeIpc complete", { channels: RUNTIME_CHANNELS });

  ipcMain.handle("runtime:run", async (_event, request: FlowRunRequest) => {
    logMain("ipc:runtime", "runtime:run invoked", summarizeRequest(request));

    if (activeAbortController) {
      logMain("ipc:runtime", "aborting previous run before starting a new one");
      activeAbortController.abort();
    }

    const abortController = new AbortController();
    activeAbortController = abortController;
    const runId = generateId("run");

    void runFlow({
      runId,
      project: request.project,
      startStepId: request.startStepId,
      filePath: request.filePath,
      signal: abortController.signal,
      emit: (event) => {
        if (
          event.type !== "log" ||
          event.entry.level === "warn" ||
          event.entry.level === "error"
        ) {
          logMain("ipc:runtime:event", `emit ${event.type}`, summarizeEvent(event));
        }

        window.webContents.send("runtime:event", event);
      }
    })
      .then((status) => {
        logMain("ipc:runtime", "runFlow resolved", { runId, status });
      })
      .catch((error) => {
        logMain("ipc:runtime", "runFlow rejected", { runId, error: serializeError(error) });
      })
      .finally(() => {
        logMain("ipc:runtime", "runFlow finished", { runId });
        if (activeAbortController === abortController) {
          activeAbortController = null;
        }
      });

    return { runId };
  });

  ipcMain.handle("runtime:stop", async () => {
    logMain("ipc:runtime", "runtime:stop invoked", { hasActiveRun: Boolean(activeAbortController) });
    activeAbortController?.abort();
    return true;
  });
}
