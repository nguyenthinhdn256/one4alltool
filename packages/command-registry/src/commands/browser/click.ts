import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const clickCommand: CommandDefinition = {
  id: "click",
  displayName: "Click",
  category: "Browser",
  description: "Click a target element by selector.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    selector: z.string().min(1)
  }),
  outputSchema: z.object({}),
  defaultValues: {
    selector: "button"
  },
  formFields: [{ name: "selector", label: "Selector", type: "text", placeholder: "button[data-test='submit']" }],
  executorKey: "browser:click"
};
