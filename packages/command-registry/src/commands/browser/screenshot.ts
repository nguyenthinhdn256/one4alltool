import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const screenshotCommand: CommandDefinition = {
  id: "screenshot",
  displayName: "Screenshot",
  category: "Browser",
  description: "Capture a screenshot of the active page.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    filename: z.string().min(1),
    fullPage: z.boolean().default(true)
  }),
  outputSchema: z.object({
    path: z.string().optional()
  }),
  defaultValues: {
    filename: "capture.png",
    fullPage: true
  },
  formFields: [
    { name: "filename", label: "Filename", type: "text" },
    { name: "fullPage", label: "Full Page", type: "boolean" }
  ],
  executorKey: "browser:screenshot"
};
