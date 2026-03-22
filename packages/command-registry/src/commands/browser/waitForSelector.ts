import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const waitForSelectorCommand: CommandDefinition = {
  id: "waitForSelector",
  displayName: "Wait For Selector",
  category: "Browser",
  description: "Wait until an element becomes visible.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    selector: z.string().min(1)
  }),
  outputSchema: z.object({}),
  defaultValues: {
    selector: "body"
  },
  formFields: [{ name: "selector", label: "Selector", type: "text" }],
  executorKey: "browser:waitForSelector"
};
