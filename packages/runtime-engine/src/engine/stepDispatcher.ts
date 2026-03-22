import { getCommandDefinition } from "@one4all/command-registry";
import type { IAutomationAdapter } from "@one4all/automation-core";
import type { Step } from "@one4all/shared-types";
import { emitLog } from "./runState";
import { resolveVariables } from "./variableResolver";
import type { RunContext } from "../types";

export interface StepDispatchResult {
  outputs?: Record<string, unknown>;
}

export async function dispatchStep(
  step: Step,
  adapter: IAutomationAdapter | undefined,
  context: RunContext
): Promise<StepDispatchResult> {
  const definition = getCommandDefinition(step.command);
  if (!definition) {
    throw new Error(`Unknown command ${step.command}`);
  }

  const resolvedInputs = resolveVariables(step.inputs, context.variables);
  const parsedInputs = definition.inputSchema.parse(resolvedInputs);

  if (definition.executorKey === "internal:logMessage") {
    emitLog(context.emit, context.runId, String(parsedInputs.message), "info", step.id);
    return {};
  }

  if (definition.executorKey === "internal:setVariable") {
    const name = String(parsedInputs.name);
    const value = String(parsedInputs.value);
    context.variables[name] = value;
    context.emit({ type: "variable:set", runId: context.runId, name, value });
    emitLog(context.emit, context.runId, `Variable ${name} set`, "info", step.id);
    return {};
  }

  if (!adapter) {
    throw new Error(`No adapter available for platform ${step.platform}`);
  }

  const result = await adapter.execute(definition.executorKey, parsedInputs, {
    step,
    variables: context.variables,
    signal: context.signal
  });

  if (step.command === "extractText" && typeof result.outputs?.text === "string") {
    const variableName = String((parsedInputs as Record<string, unknown>).variableName ?? "").trim();
    if (variableName) {
      context.variables[variableName] = result.outputs.text;
      context.emit({
        type: "variable:set",
        runId: context.runId,
        name: variableName,
        value: result.outputs.text
      });
    }
  }

  return result;
}
