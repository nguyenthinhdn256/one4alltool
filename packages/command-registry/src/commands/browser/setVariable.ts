import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const setVariableCommand: CommandDefinition = {
  id: "setVariable",
  displayName: "Set Variable",
  category: "Variables",
  description: "Set or overwrite a runtime variable.",
  platformSupport: ["browser", "mobile"],
  inputSchema: z.object({
    name: z.string().min(1),
    value: z.string()
  }),
  outputSchema: z.object({}),
  defaultValues: {
    name: "myVariable",
    value: "value"
  },
  formFields: [
    { name: "name", label: "Variable Name", type: "text" },
    { name: "value", label: "Value", type: "textarea", placeholder: "Supports {{variables}}" }
  ],
  executorKey: "internal:setVariable"
};
