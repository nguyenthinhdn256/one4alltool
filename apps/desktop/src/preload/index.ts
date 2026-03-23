import { contextBridge, ipcRenderer } from "electron";
import type {
  FlowRunRequest,
  FlowRunResponse,
  ProjectFilePayload,
  RuntimeEvent
} from "@one4all/shared-types";

function summarize(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return {
      type: "array",
      length: value.length,
      preview: value.slice(0, 5)
    };
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const summary: Record<string, unknown> = {};

    Object.entries(record).forEach(([key, currentValue]) => {
      if (key === "project" && currentValue && typeof currentValue === "object") {
        const project = currentValue as Record<string, unknown>;
        const flow = project.flow as Record<string, unknown> | undefined;
        const metadata = project.metadata as Record<string, unknown> | undefined;
        summary.project = {
          name: metadata?.name,
          stepCount: Array.isArray(flow?.steps) ? flow?.steps.length : undefined
        };
        return;
      }

      if (Array.isArray(currentValue)) {
        summary[key] = `[array:${currentValue.length}]`;
        return;
      }

      if (typeof currentValue === "object" && currentValue !== null) {
        summary[key] = "[object]";
        return;
      }

      summary[key] = currentValue;
    });

    return summary;
  }

  return value;
}

async function invokeWithDebug<T>(channel: string, payload?: unknown): Promise<T> {
  const startedAt = Date.now();
  console.info(`[preload] invoke -> ${channel}`, summarize(payload));

  try {
    const result = await ipcRenderer.invoke(channel, payload);
    console.info(`[preload] invoke <- ${channel} (${Date.now() - startedAt}ms)`, summarize(result));
    return result as T;
  } catch (error) {
    console.error(`[preload] invoke !! ${channel}`, error);
    throw error;
  }
}

console.info("[preload] preload boot start");

const api = {
  project: {
    newProject: () => invokeWithDebug<{ project: ProjectFilePayload["project"] }>("project:new"),
    openProject: () => invokeWithDebug<ProjectFilePayload | null>("project:open"),
    saveProject: (payload: ProjectFilePayload) =>
      invokeWithDebug<ProjectFilePayload | null>("project:save", payload),
    saveProjectAs: (payload: ProjectFilePayload) =>
      invokeWithDebug<ProjectFilePayload | null>("project:saveAs", payload),
    importJson: () => invokeWithDebug<ProjectFilePayload | null>("project:importJson"),
    exportJson: (payload: ProjectFilePayload) =>
      invokeWithDebug<ProjectFilePayload | null>("project:exportJson", payload)
  },
  runtime: {
    runFlow: (payload: FlowRunRequest) => invokeWithDebug<FlowRunResponse>("runtime:run", payload),
    stopFlow: () => invokeWithDebug<boolean>("runtime:stop"),
    onRuntimeEvent: (listener: (event: RuntimeEvent) => void) => {
      console.info("[preload] runtime:event listener registered");

      const wrapped = (_event: Electron.IpcRendererEvent, payload: RuntimeEvent) => {
        if (
          payload.type !== "log" ||
          payload.entry.level === "warn" ||
          payload.entry.level === "error"
        ) {
          console.info("[preload] runtime:event", payload);
        }

        listener(payload);
      };

      ipcRenderer.on("runtime:event", wrapped);

      return () => {
        console.info("[preload] runtime:event listener removed");
        ipcRenderer.removeListener("runtime:event", wrapped);
      };
    }
  }
};

try {
  contextBridge.exposeInMainWorld("desktopApi", api);
  console.info("[preload] desktopApi exposed in main world", {
    keys: Object.keys(api),
    projectKeys: Object.keys(api.project),
    runtimeKeys: Object.keys(api.runtime)
  });
} catch (error) {
  console.error("[preload] failed to expose desktopApi", error);
  throw error;
}

export type DesktopApi = typeof api;