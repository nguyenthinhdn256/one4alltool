import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const waitCommand: CommandDefinition = {
  id: "wait",
  displayName: "Wait",
  category: "Browser",
  description: "Pause the flow for a number of milliseconds.",
  platformSupport: ["browser", "mobile"],
  inputSchema: z.object({
    durationMs: z.coerce.number().int().min(0)
  }),
  outputSchema: z.object({}),
  defaultValues: {
    durationMs: 1000
  },
  formFields: [{ name: "durationMs", label: "Duration (ms)", type: "number" }],
  executorKey: "browser:wait"
};
