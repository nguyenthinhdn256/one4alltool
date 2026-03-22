import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const assertTextCommand: CommandDefinition = {
  id: "assertText",
  displayName: "Assert Text",
  category: "Assertions",
  description: "Assert that element text includes a value.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    selector: z.string().min(1),
    expectedText: z.string().min(1)
  }),
  outputSchema: z.object({}),
  defaultValues: {
    selector: "body",
    expectedText: "Example Domain"
  },
  formFields: [
    { name: "selector", label: "Selector", type: "text" },
    { name: "expectedText", label: "Expected Text", type: "text", placeholder: "Supports {{variables}}" }
  ],
  executorKey: "browser:assertText"
};
