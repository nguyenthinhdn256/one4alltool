import type { Platform } from "@one4all/shared-types";
import type { ZodTypeAny } from "zod";

export type FieldType = "text" | "textarea" | "number" | "boolean" | "select";

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface CommandFormField {
  name: string;
  label: string;
  type: FieldType;
  description?: string;
  placeholder?: string;
  options?: FormFieldOption[];
}

export interface CommandDefinition {
  id: string;
  displayName: string;
  category: string;
  description: string;
  platformSupport: Platform[];
  inputSchema: ZodTypeAny;
  outputSchema: ZodTypeAny;
  defaultValues: Record<string, unknown>;
  formFields: CommandFormField[];
  executorKey: string;
}
