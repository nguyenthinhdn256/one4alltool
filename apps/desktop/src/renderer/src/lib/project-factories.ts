import { getCommandDefinition } from "@one4all/command-registry";
import { defaultRetryPolicy, nowIso, type Step } from "@one4all/shared-types";

export function createStepFromCommand(commandId: string): Step {
  const definition = getCommandDefinition(commandId);
  if (!definition) {
    throw new Error(`Unknown command: ${commandId}`);
  }

  const timestamp = nowIso();
  return {
    id: crypto.randomUUID(),
    command: definition.id,
    label: definition.displayName,
    platform: definition.platformSupport[0] ?? "browser",
    enabled: true,
    inputs: structuredClone(definition.defaultValues),
    outputs: {},
    timeoutMs: 15000,
    retryPolicy: defaultRetryPolicy(),
    continueOnError: false,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}
