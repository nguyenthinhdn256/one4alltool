import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { getCommandDefinition } from "@one4all/command-registry";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { useProjectStore } from "../../stores/projectStore";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { cn } from "../../lib/cn";

const statusStyles: Record<string, string> = {
  pending: "border-slate-700 text-slate-300",
  running: "border-blue-500 text-blue-300",
  success: "border-emerald-500 text-emerald-300",
  failed: "border-red-500 text-red-300",
  skipped: "border-amber-500 text-amber-300"
};

export function StepList() {
  const {
    project,
    selectedStepId,
    selectStep,
    deleteStep,
    duplicateStep,
    moveStepUp,
    moveStepDown,
    toggleStepEnabled
  } = useProjectStore();

  const stepStatuses = useRuntimeStore((state) => state.stepStatuses);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-800 px-4 py-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Flow Editor</h2>
        <p className="mt-1 text-xs text-slate-400">Select a step to edit it in the Step Inspector.</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {project.flow.steps.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
              Add commands from the Command Library to start building your flow.
            </div>
          ) : null}

          {project.flow.steps.map((step, index) => {
            const definition = getCommandDefinition(step.command);
            const status = stepStatuses[step.id];
            return (
              <button
                key={step.id}
                className={cn(
                  "w-full rounded-xl border p-4 text-left transition",
                  selectedStepId === step.id
                    ? "border-blue-500 bg-slate-900"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                )}
                onClick={() => selectStep(step.id)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">#{index + 1}</span>
                      <h3 className="truncate text-sm font-semibold text-slate-100">{step.label}</h3>
                      <Badge>{definition?.displayName ?? step.command}</Badge>
                      {status ? <Badge className={statusStyles[status]}>{status}</Badge> : null}
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                      {definition?.description ?? "Custom step"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-xs text-slate-400">
                      <Checkbox
                        checked={step.enabled}
                        onChange={() => toggleStepEnabled(step.id)}
                        onClick={(event) => event.stopPropagation()}
                      />
                      enabled
                    </label>
                    <Button
                      variant="ghost"
                      onClick={(event) => {
                        event.stopPropagation();
                        moveStepUp(step.id);
                      }}
                      disabled={index === 0}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={(event) => {
                        event.stopPropagation();
                        moveStepDown(step.id);
                      }}
                      disabled={index === project.flow.steps.length - 1}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={(event) => {
                        event.stopPropagation();
                        duplicateStep(step.id);
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={(event) => {
                        event.stopPropagation();
                        deleteStep(step.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-300" />
                    </Button>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
