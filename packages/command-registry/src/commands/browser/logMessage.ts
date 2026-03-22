import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const logMessageCommand: CommandDefinition = {
  id: "logMessage",
  displayName: "Log Message",
  category: "Common",
  description: "Write a message to the run console.",
  platformSupport: ["browser", "mobile"],
  inputSchema: z.object({
    message: z.string()
  }),
  outputSchema: z.object({}),
  defaultValues: {
    message: "Hello from step builder"
  },
  formFields: [{ name: "message", label: "Message", type: "textarea", placeholder: "Supports {{variables}}" }],
  executorKey: "internal:logMessage"
};
