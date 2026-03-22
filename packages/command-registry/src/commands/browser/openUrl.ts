import { z } from "zod";
import type { CommandDefinition } from "../../types";

export const openUrlCommand: CommandDefinition = {
  id: "openUrl",
  displayName: "Open URL",
  category: "Browser",
  description: "Navigate the active page to a target URL.",
  platformSupport: ["browser"],
  inputSchema: z.object({
    url: z.string().url(),
    waitUntil: z.enum(["load", "domcontentloaded", "networkidle"]).default("load")
  }),
  outputSchema: z.object({}),
  defaultValues: {
    url: "https://example.com",
    waitUntil: "load"
  },
  formFields: [
    { name: "url", label: "URL", type: "text", placeholder: "https://example.com" },
    {
      name: "waitUntil",
      label: "Wait Until",
      type: "select",
      options: [
        { label: "load", value: "load" },
        { label: "domcontentloaded", value: "domcontentloaded" },
        { label: "networkidle", value: "networkidle" }
      ]
    }
  ],
  executorKey: "browser:openUrl"
};
