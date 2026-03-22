import { Play, Save, Square, Upload, Download, FolderOpen, FilePlus2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useProjectStore } from "../../stores/projectStore";
import { useRuntimeStore } from "../../stores/runtimeStore";

export function ProjectToolbar() {
  const {
    project,
    filePath,
    updateProjectMetadata,
    openProject,
    saveProject,
    saveProjectAs,
    newProject,
    importJson,
    exportJson,
    selectedStepId
  } = useProjectStore();

  const { status, runFlow, stopFlow } = useRuntimeStore();

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <Input
          value={project.metadata.name}
          onChange={(event) => updateProjectMetadata({ name: event.target.value })}
          className="h-11 text-base font-semibold"
        />
        <p className="mt-1 truncate text-xs text-slate-400">{filePath ?? "Unsaved project"}</p>
      </div>
      <Button variant="secondary" onClick={() => void newProject()}>
        <FilePlus2 className="mr-2 h-4 w-4" />
        New
      </Button>
      <Button variant="secondary" onClick={() => void openProject()}>
        <FolderOpen className="mr-2 h-4 w-4" />
        Open
      </Button>
      <Button variant="secondary" onClick={() => void saveProject()}>
        <Save className="mr-2 h-4 w-4" />
        Save
      </Button>
      <Button variant="secondary" onClick={() => void saveProjectAs()}>
        <Upload className="mr-2 h-4 w-4" />
        Save As
      </Button>
      <Button variant="secondary" onClick={() => void importJson()}>
        <Download className="mr-2 h-4 w-4" />
        Import
      </Button>
      <Button variant="secondary" onClick={() => void exportJson()}>
        <Upload className="mr-2 h-4 w-4" />
        Export
      </Button>
      <Button onClick={() => void runFlow(undefined)} disabled={status === "running"}>
        <Play className="mr-2 h-4 w-4" />
        Run Flow
      </Button>
      <Button onClick={() => void runFlow(selectedStepId ?? undefined)} disabled={status === "running"} variant="secondary">
        <Play className="mr-2 h-4 w-4" />
        Run From Step
      </Button>
      <Button variant="danger" onClick={() => void stopFlow()} disabled={status !== "running"}>
        <Square className="mr-2 h-4 w-4" />
        Stop
      </Button>
    </div>
  );
}
