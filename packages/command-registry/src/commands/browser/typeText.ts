import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const typeTextCommand: CommandDefinition = {
  id: "typeText",
  displayName: "Type Text",
  category: "Browser",
  description: "Fill text into an element.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    selector: z.string().min(1),
    text: z.string()
  }),
  outputSchema: z.object({}),
  defaultValues: {
    selector: "input",
    text: ""
  },
  formFields: [
    { name: "selector", label: "Selector", type: "text" },
    { name: "text", label: "Text", type: "textarea", placeholder: "Supports {{variables}}" }
  ],
  executorKey: "browser:typeText"
};
