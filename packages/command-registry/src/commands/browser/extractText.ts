import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const extractTextCommand: CommandDefinition = {
  id: "extractText",
  displayName: "Extract Text",
  category: "Browser",
  description: "Read text content from an element and optionally map it to a variable.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    selector: z.string().min(1),
    variableName: z.string().optional()
  }),
  outputSchema: z.object({
    text: z.string().optional()
  }),
  defaultValues: {
    selector: "body",
    variableName: "pageText"
  },
  formFields: [
    { name: "selector", label: "Selector", type: "text" },
    { name: "variableName", label: "Variable Name", type: "text", placeholder: "pageText" }
  ],
  executorKey: "browser:extractText"
};
