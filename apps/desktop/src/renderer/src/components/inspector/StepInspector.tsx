import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { getCommandDefinition } from "@one4all/command-registry";
import { nowIso } from "@one4all/shared-types";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { useProjectStore } from "../../stores/projectStore";

type FormValues = Record<string, unknown>;

export function StepInspector() {
  const { project, selectedStepId, updateStep, selectedStep } = useProjectStore();
  const form = useForm<FormValues>({ defaultValues: {} });

  useEffect(() => {
    if (!selectedStep) {
      return;
    }

    form.reset({
      label: selectedStep.label,
      enabled: selectedStep.enabled,
      timeoutMs: selectedStep.timeoutMs,
      continueOnError: selectedStep.continueOnError,
      retryAttempts: selectedStep.retryPolicy.attempts,
      retryDelayMs: selectedStep.retryPolicy.delayMs,
      ...selectedStep.inputs
    });
  }, [form, selectedStep]);

  if (!selectedStep) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">
        Select a step to view the Step Inspector.
      </div>
    );
  }

  const definition = getCommandDefinition(selectedStep.command);
  if (!definition) {
    return <div className="p-6 text-sm text-red-400">Command definition not found.</div>;
  }

  const onSubmit = form.handleSubmit((values) => {
    const inputValues = Object.fromEntries(
      Object.keys(selectedStep.inputs).map((key) => [key, values[key]])
    );

    const parsed = definition.inputSchema.safeParse(inputValues);
    if (!parsed.success) {
      form.setError("root", {
        message: parsed.error.issues.map((issue) => issue.message).join(", ")
      });
      return;
    }

    updateStep(selectedStep.id, {
      label: String(values.label),
      enabled: Boolean(values.enabled),
      timeoutMs: Number(values.timeoutMs),
      continueOnError: Boolean(values.continueOnError),
      retryPolicy: {
        attempts: Number(values.retryAttempts),
        delayMs: Number(values.retryDelayMs)
      },
      inputs: parsed.data,
      updatedAt: nowIso()
    });
  });

  return (
    <div className="h-full overflow-y-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Step Inspector</CardTitle>
          <p className="mt-1 text-xs text-slate-400">{definition.description}</p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label>Label</Label>
              <Input {...form.register("label")} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Timeout (ms)</Label>
                <Input type="number" {...form.register("timeoutMs", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Platform</Label>
                <Input value={selectedStep.platform} readOnly />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Retry Attempts</Label>
                <Input type="number" {...form.register("retryAttempts", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Retry Delay (ms)</Label>
                <Input type="number" {...form.register("retryDelayMs", { valueAsNumber: true })} />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <Checkbox {...form.register("enabled")} />
                Enabled
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <Checkbox {...form.register("continueOnError")} />
                Continue on Error
              </label>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Command Inputs</p>
              <div className="space-y-4">
                {definition.formFields.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label>{field.label}</Label>
                    {field.type === "textarea" ? (
                      <Textarea placeholder={field.placeholder} {...form.register(field.name)} />
                    ) : null}
                    {field.type === "text" ? (
                      <Input placeholder={field.placeholder} {...form.register(field.name)} />
                    ) : null}
                    {field.type === "number" ? (
                      <Input type="number" {...form.register(field.name, { valueAsNumber: true })} />
                    ) : null}
                    {field.type === "boolean" ? (
                      <label className="flex items-center gap-2 text-sm text-slate-300">
                        <Checkbox {...form.register(field.name)} />
                        {field.description ?? "Enabled"}
                      </label>
                    ) : null}
                    {field.type === "select" ? (
                      <Select {...form.register(field.name)}>
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    ) : null}
                    {field.description ? <p className="text-xs text-slate-500">{field.description}</p> : null}
                  </div>
                ))}
              </div>
            </div>

            {form.formState.errors.root?.message ? (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {form.formState.errors.root.message}
              </div>
            ) : null}

            <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 text-xs text-slate-400">
              <p>Command: {definition.id}</p>
              <p>Platform support: {definition.platformSupport.join(", ")}</p>
              <p>Project steps: {project.flow.steps.length}</p>
            </div>

            <Button className="w-full" type="submit">
              Apply Step Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
