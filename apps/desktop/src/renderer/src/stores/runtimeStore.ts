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

function logRuntimeStore(message: string, detail?: unknown): void {
  console.info(`[renderer][runtimeStore] ${message}`, detail);
}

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

    const desktopApi = window.desktopApi;

    if (!desktopApi) {
      console.error("[runtimeStore.initialize] window.desktopApi is undefined");
      return;
    }

    if (!desktopApi.runtime) {
      console.error("[runtimeStore.initialize] window.desktopApi.runtime is undefined", {
        desktopApiKeys: Object.keys(desktopApi)
      });
      return;
    }

    if (typeof desktopApi.runtime.onRuntimeEvent !== "function") {
      console.error("[runtimeStore.initialize] onRuntimeEvent is not available", {
        runtimeKeys: Object.keys(desktopApi.runtime)
      });
      return;
    }

    isSubscribed = true;

    console.log("[runtimeStore.initialize] subscribing runtime events");

    desktopApi.runtime.onRuntimeEvent((event) => {
      console.log("[runtimeStore] runtime:event", event);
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
    logRuntimeStore("runFlow requested", {
      startStepId,
      filePath,
      projectName: project.metadata.name,
      stepCount: project.flow.steps.length
    });

    try {
      const response = await window.desktopApi.runtime.runFlow({
        project,
        filePath,
        startStepId
      });
      logRuntimeStore("runFlow invoke resolved", response);
    } catch (error) {
      console.error("[renderer][runtimeStore] runFlow failed", error);
      throw error;
    }
  },

  stopFlow: async () => {
    logRuntimeStore("stopFlow requested", { activeRunId: get().activeRunId });

    try {
      await window.desktopApi.runtime.stopFlow();
      logRuntimeStore("stopFlow invoke resolved");
    } catch (error) {
      console.error("[renderer][runtimeStore] stopFlow failed", error);
      throw error;
    }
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
