import { z } from "zod";
import { flowSchema } from "./flowSchema";

export const variableSchema = z.object({
  name: z.string().min(1),
  value: z.string(),
  source: z.string().optional()
});

export const runHistoryItemSchema = z.object({
  id: z.string().min(1),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime().optional(),
  status: z.enum(["idle", "pending", "running", "success", "failed", "stopped"])
});

export const projectSettingsSchema = z.object({
  browser: z.object({
    headless: z.boolean(),
    timeoutMs: z.number().int().min(0)
  }),
  runtime: z.object({
    artifactsDir: z.string().min(1)
  })
});

export const projectMetadataSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const projectSchema = z.object({
  version: z.string().min(1),
  metadata: projectMetadataSchema,
  flow: flowSchema,
  variables: z.array(variableSchema),
  settings: projectSettingsSchema,
  runHistory: z.array(runHistoryItemSchema)
});
