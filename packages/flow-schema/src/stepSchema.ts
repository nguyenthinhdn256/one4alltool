import { z } from "zod";

export const retryPolicySchema = z.object({
  attempts: z.number().int().min(1),
  delayMs: z.number().int().min(0)
});

export const stepSchema = z.object({
  id: z.string().min(1),
  command: z.string().min(1),
  label: z.string().min(1),
  platform: z.enum(["browser", "mobile"]),
  enabled: z.boolean(),
  inputs: z.record(z.unknown()),
  outputs: z.record(z.unknown()),
  timeoutMs: z.number().int().min(0),
  retryPolicy: retryPolicySchema,
  continueOnError: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});
