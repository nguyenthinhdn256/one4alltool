import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const scrollCommand: CommandDefinition = {
  id: "scroll",
  displayName: "Scroll",
  category: "Browser",
  description: "Scroll the active page by X/Y pixels.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    x: z.coerce.number().int(),
    y: z.coerce.number().int()
  }),
  outputSchema: z.object({}),
  defaultValues: {
    x: 0,
    y: 500
  },
  formFields: [
    { name: "x", label: "Scroll X", type: "number" },
    { name: "y", label: "Scroll Y", type: "number" }
  ],
  executorKey: "browser:scroll"
};
