import fs from "node:fs/promises";
import { dialog, ipcMain } from "electron";
import { createEmptyProject, nowIso, type Project, type ProjectFilePayload } from "@one4all/shared-types";
import { parseProject } from "@one4all/flow-schema";
import { logMain, serializeError } from "../logger";

const PROJECT_CHANNELS = [
  "project:new",
  "project:open",
  "project:save",
  "project:saveAs",
  "project:importJson",
  "project:exportJson"
] as const;

function summarizePayload(payload?: ProjectFilePayload | null): Record<string, unknown> {
  if (!payload) {
    return { payload: null };
  }

  return {
    filePath: payload.filePath,
    projectName: payload.project?.metadata?.name,
    stepCount: payload.project?.flow?.steps?.length
  };
}

async function loadProjectFromPath(filePath: string): Promise<ProjectFilePayload> {
  logMain("ipc:project", "loadProjectFromPath", { filePath });
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = parseProject(JSON.parse(raw));
  return {
    project: parsed,
    filePath
  };
}

async function writeProject(filePath: string, project: Project): Promise<ProjectFilePayload> {
  logMain("ipc:project", "writeProject", {
    filePath,
    projectName: project.metadata.name,
    stepCount: project.flow.steps.length
  });

  project.metadata.updatedAt = nowIso();
  await fs.writeFile(filePath, JSON.stringify(project, null, 2), "utf-8");
  return {
    project,
    filePath
  };
}

async function promptSave(project: Project, filePath?: string): Promise<ProjectFilePayload | null> {
  if (filePath) {
    return writeProject(filePath, project);
  }

  const result = await dialog.showSaveDialog({
    title: "Save Project",
    filters: [{ name: "Flow Project", extensions: ["json"] }],
    defaultPath: `${project.metadata.name || "project"}.json`
  });

  logMain("ipc:project", "showSaveDialog result", result);

  if (result.canceled || !result.filePath) {
    return null;
  }

  return writeProject(result.filePath, project);
}

export function registerProjectIpc(): void {
  PROJECT_CHANNELS.forEach((channel) => ipcMain.removeHandler(channel));
  logMain("ipc:project", "registerProjectIpc complete", { channels: PROJECT_CHANNELS });

  ipcMain.handle("project:new", async () => {
    logMain("ipc:project", "project:new invoked");
    return { project: createEmptyProject() };
  });

  ipcMain.handle("project:open", async () => {
    logMain("ipc:project", "project:open invoked");

    try {
      const result = await dialog.showOpenDialog({
        title: "Open Project",
        filters: [{ name: "Flow Project", extensions: ["json"] }],
        properties: ["openFile"]
      });

      logMain("ipc:project", "showOpenDialog result", result);

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const payload = await loadProjectFromPath(result.filePaths[0]);
      logMain("ipc:project", "project:open success", summarizePayload(payload));
      return payload;
    } catch (error) {
      logMain("ipc:project", "project:open failed", serializeError(error));
      throw error;
    }
  });

  ipcMain.handle("project:save", async (_event, payload: ProjectFilePayload) => {
    logMain("ipc:project", "project:save invoked", summarizePayload(payload));

    try {
      const result = await promptSave(payload.project, payload.filePath);
      logMain("ipc:project", "project:save result", summarizePayload(result));
      return result;
    } catch (error) {
      logMain("ipc:project", "project:save failed", serializeError(error));
      throw error;
    }
  });

  ipcMain.handle("project:saveAs", async (_event, payload: ProjectFilePayload) => {
    logMain("ipc:project", "project:saveAs invoked", summarizePayload(payload));

    try {
      const result = await promptSave(payload.project, undefined);
      logMain("ipc:project", "project:saveAs result", summarizePayload(result));
      return result;
    } catch (error) {
      logMain("ipc:project", "project:saveAs failed", serializeError(error));
      throw error;
    }
  });

  ipcMain.handle("project:importJson", async () => {
    logMain("ipc:project", "project:importJson invoked");

    try {
      const result = await dialog.showOpenDialog({
        title: "Import Flow JSON",
        filters: [{ name: "Flow JSON", extensions: ["json"] }],
        properties: ["openFile"]
      });

      logMain("ipc:project", "import showOpenDialog result", result);

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const loaded = await loadProjectFromPath(result.filePaths[0]);
      const payload = { ...loaded, filePath: undefined };
      logMain("ipc:project", "project:importJson result", summarizePayload(payload));
      return payload;
    } catch (error) {
      logMain("ipc:project", "project:importJson failed", serializeError(error));
      throw error;
    }
  });

  ipcMain.handle("project:exportJson", async (_event, payload: ProjectFilePayload) => {
    logMain("ipc:project", "project:exportJson invoked", summarizePayload(payload));

    try {
      const result = await promptSave(payload.project, undefined);
      logMain("ipc:project", "project:exportJson result", summarizePayload(result));
      return result;
    } catch (error) {
      logMain("ipc:project", "project:exportJson failed", serializeError(error));
      throw error;
    }
  });
}
