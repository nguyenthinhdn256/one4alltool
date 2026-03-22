import type { Project } from "@one4all/shared-types";
import { projectSchema } from "./projectSchema";

export function validateProject(payload: unknown) {
  return projectSchema.safeParse(payload);
}

export function parseProject(payload: unknown): Project {
  return projectSchema.parse(payload);
}
