// @vitest-environment node
import { resolveVariables } from "./variableResolver";

describe("resolveVariables", () => {
  it("resolves string tokens recursively", () => {
    const result = resolveVariables(
      {
        greeting: "Hello {{name}}",
        nested: {
          value: "{{city}}"
        }
      },
      {
        name: "Alice",
        city: "HCMC"
      }
    );

    expect(result).toEqual({
      greeting: "Hello Alice",
      nested: {
        value: "HCMC"
      }
    });
  });
});
