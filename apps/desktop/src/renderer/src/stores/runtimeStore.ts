import { create } from "zustand";
import type { LogEntry, RunStatus, RuntimeEvent, StepExecutionStatus } from "@one4all/shared-types";
import { useProjectStore } from "./projectStore";

interface RuntimeStoreState {
  status: RunStatus;
  activeRunId?: string;
  logs: LogEntry[];
  stepStatuses: Record<string, StepExecutionStatus>;
  variables: Record<string, string>;
  initialize: () => void;
  applyRuntimeEvent: (event: RuntimeEvent) => void;
  runFlow: (startStepId?: string) => Promise<void>;
  stopFlow: () => Promise<void>;
  reset: () => void;
}

let isSubscribed = false;

export const useRuntimeStore = create<RuntimeStoreState>((set, get) => ({
  status: "idle",
  activeRunId: undefined,
  logs: [],
  stepStatuses: {},
  variables: {},

  initialize: () => {
    if (isSubscribed) {
      return;
    }

    isSubscribed = true;
    window.desktopApi.runtime.onRuntimeEvent((event) => {
      get().applyRuntimeEvent(event);
    });
  },

  applyRuntimeEvent: (event) =>
    set((state) => {
      switch (event.type) {
        case "run:start":
          return {
            ...state,
            activeRunId: event.runId,
            status: "running",
            logs: [],
            stepStatuses: {},
            variables: {}
          };
        case "run:status":
          return {
            ...state,
            status: event.status
          };
        case "step:status":
          return {
            ...state,
            stepStatuses: {
              ...state.stepStatuses,
              [event.payload.stepId]: event.payload.status
            }
          };
        case "log":
          return {
            ...state,
            logs: [...state.logs, event.entry]
          };
        case "variable:set":
          return {
            ...state,
            variables: {
              ...state.variables,
              [event.name]: event.value
            }
          };
        case "run:end":
          return {
            ...state,
            status: event.status
          };
        default:
          return state;
      }
    }),

  runFlow: async (startStepId) => {
    const { project, filePath } = useProjectStore.getState();
    await window.desktopApi.runtime.runFlow({
      project,
      filePath,
      startStepId
    });
  },

  stopFlow: async () => {
    await window.desktopApi.runtime.stopFlow();
  },

  reset: () =>
    set({
      status: "idle",
      activeRunId: undefined,
      logs: [],
      stepStatuses: {},
      variables: {}
    })
}));
