import { render, screen } from "@testing-library/react";
import { StepList } from "./StepList";
import { useProjectStore } from "../../stores/projectStore";

describe("StepList", () => {
  it("renders empty state", () => {
    useProjectStore.setState({
      project: {
        ...useProjectStore.getState().project,
        flow: {
          ...useProjectStore.getState().project.flow,
          steps: []
        }
      },
      selectedStepId: undefined,
      selectedStep: undefined
    });
    render(<StepList />);
    expect(screen.getByText(/Add commands from the Command Library/i)).toBeInTheDocument();
  });
});
