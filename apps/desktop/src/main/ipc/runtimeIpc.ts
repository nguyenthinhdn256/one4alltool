import { ipcMain, type BrowserWindow } from "electron";
import { generateId, type FlowRunRequest } from "@one4all/shared-types";
import { runFlow } from "@one4all/runtime-engine";

let activeAbortController: AbortController | null = null;

export function registerRuntimeIpc(window: BrowserWindow): void {
  ipcMain.handle("runtime:run", async (_event, request: FlowRunRequest) => {
    if (activeAbortController) {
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
        window.webContents.send("runtime:event", event);
      }
    }).finally(() => {
      if (activeAbortController === abortController) {
        activeAbortController = null;
      }
    });

    return { runId };
  });

  ipcMain.handle("runtime:stop", async () => {
    activeAbortController?.abort();
    return true;
  });
}
