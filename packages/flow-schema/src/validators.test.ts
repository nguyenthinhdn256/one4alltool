// @vitest-environment node
import { createEmptyProject } from "@one4all/shared-types";
import { validateProject } from "./validators";

describe("validateProject", () => {
  it("accepts a valid project", () => {
    const result = validateProject(createEmptyProject("QA Project"));
    expect(result.success).toBe(true);
  });

  it("rejects invalid metadata", () => {
    const project = createEmptyProject();
    // @ts-expect-error test corruption
    project.metadata.name = "";
    const result = validateProject(project);
    expect(result.success).toBe(false);
  });
});
