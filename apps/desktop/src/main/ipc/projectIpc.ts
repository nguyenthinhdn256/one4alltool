import fs from "node:fs/promises";
import { dialog, ipcMain } from "electron";
import { createEmptyProject, nowIso, type Project, type ProjectFilePayload } from "@one4all/shared-types";
import { parseProject } from "@one4all/flow-schema";

async function loadProjectFromPath(filePath: string): Promise<ProjectFilePayload> {
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = parseProject(JSON.parse(raw));
  return {
    project: parsed,
    filePath
  };
}

async function writeProject(filePath: string, project: Project): Promise<ProjectFilePayload> {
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

  if (result.canceled || !result.filePath) {
    return null;
  }

  return writeProject(result.filePath, project);
}

export function registerProjectIpc(): void {
  ipcMain.handle("project:new", async () => {
    return { project: createEmptyProject() };
  });

  ipcMain.handle("project:open", async () => {
    const result = await dialog.showOpenDialog({
      title: "Open Project",
      filters: [{ name: "Flow Project", extensions: ["json"] }],
      properties: ["openFile"]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return loadProjectFromPath(result.filePaths[0]);
  });

  ipcMain.handle("project:save", async (_event, payload: ProjectFilePayload) => {
    return promptSave(payload.project, payload.filePath);
  });

  ipcMain.handle("project:saveAs", async (_event, payload: ProjectFilePayload) => {
    return promptSave(payload.project, undefined);
  });

  ipcMain.handle("project:importJson", async () => {
    const result = await dialog.showOpenDialog({
      title: "Import Flow JSON",
      filters: [{ name: "Flow JSON", extensions: ["json"] }],
      properties: ["openFile"]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const loaded = await loadProjectFromPath(result.filePaths[0]);
    return { ...loaded, filePath: undefined };
  });

  ipcMain.handle("project:exportJson", async (_event, payload: ProjectFilePayload) => {
    return promptSave(payload.project, undefined);
  });
}
