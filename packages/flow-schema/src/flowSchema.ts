import { z } from "zod";
import { stepSchema } from "./stepSchema";

export const flowMetadataSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string()
});

export const flowSchema = z.object({
  metadata: flowMetadataSchema,
  steps: z.array(stepSchema)
});
