import { contextBridge, ipcRenderer } from "electron";
import type { FlowRunRequest, FlowRunResponse, ProjectFilePayload, RuntimeEvent } from "@one4all/shared-types";

const api = {
  project: {
    newProject: () => ipcRenderer.invoke("project:new") as Promise<ProjectFilePayload>,
    openProject: () => ipcRenderer.invoke("project:open") as Promise<ProjectFilePayload | null>,
    saveProject: (payload: ProjectFilePayload) => ipcRenderer.invoke("project:save", payload) as Promise<ProjectFilePayload | null>,
    saveProjectAs: (payload: ProjectFilePayload) => ipcRenderer.invoke("project:saveAs", payload) as Promise<ProjectFilePayload | null>,
    importJson: () => ipcRenderer.invoke("project:importJson") as Promise<ProjectFilePayload | null>,
    exportJson: (payload: ProjectFilePayload) => ipcRenderer.invoke("project:exportJson", payload) as Promise<ProjectFilePayload | null>
  },
  runtime: {
    runFlow: (payload: FlowRunRequest) => ipcRenderer.invoke("runtime:run", payload) as Promise<FlowRunResponse>,
    stopFlow: () => ipcRenderer.invoke("runtime:stop") as Promise<boolean>,
    onRuntimeEvent: (listener: (event: RuntimeEvent) => void) => {
      const wrapped = (_event: Electron.IpcRendererEvent, payload: RuntimeEvent) => listener(payload);
      ipcRenderer.on("runtime:event", wrapped);
      return () => ipcRenderer.removeListener("runtime:event", wrapped);
    }
  }
};

contextBridge.exposeInMainWorld("desktopApi", api);

export type DesktopApi = typeof api;
