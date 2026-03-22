function resolveString(value: string, variables: Record<string, string>): string {
  return value.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_match, variableName: string) => {
    return variables[variableName] ?? "";
  });
}

export function resolveVariables<T>(input: T, variables: Record<string, string>): T {
  if (typeof input === "string") {
    return resolveString(input, variables) as T;
  }

  if (Array.isArray(input)) {
    return input.map((item) => resolveVariables(item, variables)) as T;
  }

  if (input && typeof input === "object") {
    return Object.fromEntries(
      Object.entries(input as Record<string, unknown>).map(([key, value]) => [
        key,
        resolveVariables(value, variables)
      ])
    ) as T;
  }

  return input;
}
