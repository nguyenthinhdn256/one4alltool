import { create } from "zustand";
import { createEmptyProject, nowIso, type Project, type ProjectFilePayload, type ProjectSettings, type Step } from "@one4all/shared-types";
import { createStepFromCommand } from "../lib/project-factories";
import { moveItem } from "../lib/step-utils";

interface ProjectStoreState {
  project: Project;
  filePath?: string;
  selectedStepId?: string;
  selectedStep?: Step;
  isDirty: boolean;
  setProjectPayload: (payload: ProjectFilePayload) => void;
  newProject: () => Promise<void>;
  openProject: () => Promise<void>;
  saveProject: () => Promise<void>;
  saveProjectAs: () => Promise<void>;
  importJson: () => Promise<void>;
  exportJson: () => Promise<void>;
  updateProjectMetadata: (partial: Partial<Project["metadata"]>) => void;
  updateProjectSettings: (settings: Partial<ProjectSettings>) => void;
  addStep: (commandId: string) => void;
  updateStep: (stepId: string, partial: Partial<Step>) => void;
  deleteStep: (stepId: string) => void;
  duplicateStep: (stepId: string) => void;
  moveStepUp: (stepId: string) => void;
  moveStepDown: (stepId: string) => void;
  toggleStepEnabled: (stepId: string) => void;
  selectStep: (stepId?: string) => void;
}

function withDirty(project: Project): Project {
  return {
    ...project,
    metadata: {
      ...project.metadata,
      updatedAt: nowIso()
    }
  };
}

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  project: createEmptyProject(),
  filePath: undefined,
  selectedStepId: undefined,
  selectedStep: undefined,
  isDirty: false,

  setProjectPayload: (payload) =>
    set({
      project: payload.project,
      filePath: payload.filePath,
      selectedStepId: payload.project.flow.steps[0]?.id,
      selectedStep: payload.project.flow.steps[0],
      isDirty: false
    }),

  newProject: async () => {
    const payload = await window.desktopApi.project.newProject();
    get().setProjectPayload(payload);
  },

  openProject: async () => {
    const payload = await window.desktopApi.project.openProject();
    if (payload) {
      get().setProjectPayload(payload);
    }
  },

  saveProject: async () => {
    const payload = await window.desktopApi.project.saveProject({
      project: get().project,
      filePath: get().filePath
    });
    if (payload) {
      get().setProjectPayload(payload);
    }
  },

  saveProjectAs: async () => {
    const payload = await window.desktopApi.project.saveProjectAs({
      project: get().project,
      filePath: get().filePath
    });
    if (payload) {
      get().setProjectPayload(payload);
    }
  },

  importJson: async () => {
    const payload = await window.desktopApi.project.importJson();
    if (payload) {
      get().setProjectPayload(payload);
    }
  },

  exportJson: async () => {
    await window.desktopApi.project.exportJson({
      project: get().project,
      filePath: get().filePath
    });
  },

  updateProjectMetadata: (partial) =>
    set((state) => ({
      project: withDirty({
        ...state.project,
        metadata: {
          ...state.project.metadata,
          ...partial
        }
      }),
      isDirty: true
    })),

  updateProjectSettings: (settings) =>
    set((state) => ({
      project: withDirty({
        ...state.project,
        settings: {
          ...state.project.settings,
          ...settings,
          browser: {
            ...state.project.settings.browser,
            ...settings.browser
          },
          runtime: {
            ...state.project.settings.runtime,
            ...settings.runtime
          }
        }
      }),
      isDirty: true
    })),

  addStep: (commandId) =>
    set((state) => {
      const newStep = createStepFromCommand(commandId);
      const insertIndex = state.selectedStepId
        ? state.project.flow.steps.findIndex((step) => step.id === state.selectedStepId) + 1
        : state.project.flow.steps.length;

      const nextSteps = [...state.project.flow.steps];
      nextSteps.splice(insertIndex, 0, newStep);

      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStepId: newStep.id,
        selectedStep: newStep,
        isDirty: true
      };
    }),

  updateStep: (stepId, partial) =>
    set((state) => {
      const nextSteps = state.project.flow.steps.map((step) =>
        step.id === stepId
          ? {
              ...step,
              ...partial,
              updatedAt: nowIso()
            }
          : step
      );

      const selectedStep = nextSteps.find((step) => step.id === state.selectedStepId);

      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStep,
        isDirty: true
      };
    }),

  deleteStep: (stepId) =>
    set((state) => {
      const nextSteps = state.project.flow.steps.filter((step) => step.id !== stepId);
      const selectedStep = nextSteps[0];
      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStepId: selectedStep?.id,
        selectedStep,
        isDirty: true
      };
    }),

  duplicateStep: (stepId) =>
    set((state) => {
      const index = state.project.flow.steps.findIndex((step) => step.id === stepId);
      if (index < 0) {
        return state;
      }

      const source = state.project.flow.steps[index];
      const duplicated: Step = {
        ...source,
        id: crypto.randomUUID(),
        label: `${source.label} Copy`,
        createdAt: nowIso(),
        updatedAt: nowIso()
      };
      const nextSteps = [...state.project.flow.steps];
      nextSteps.splice(index + 1, 0, duplicated);

      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStepId: duplicated.id,
        selectedStep: duplicated,
        isDirty: true
      };
    }),

  moveStepUp: (stepId) =>
    set((state) => {
      const index = state.project.flow.steps.findIndex((step) => step.id === stepId);
      if (index <= 0) {
        return state;
      }

      const nextSteps = moveItem(state.project.flow.steps, index, index - 1);
      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStep: nextSteps.find((step) => step.id === state.selectedStepId),
        isDirty: true
      };
    }),

  moveStepDown: (stepId) =>
    set((state) => {
      const index = state.project.flow.steps.findIndex((step) => step.id === stepId);
      if (index < 0 || index >= state.project.flow.steps.length - 1) {
        return state;
      }

      const nextSteps = moveItem(state.project.flow.steps, index, index + 1);
      return {
        project: withDirty({
          ...state.project,
          flow: {
            ...state.project.flow,
            steps: nextSteps
          }
        }),
        selectedStep: nextSteps.find((step) => step.id === state.selectedStepId),
        isDirty: true
      };
    }),

  toggleStepEnabled: (stepId) => {
    const step = get().project.flow.steps.find((item) => item.id === stepId);
    if (!step) {
      return;
    }

    get().updateStep(stepId, { enabled: !step.enabled });
  },

  selectStep: (stepId) =>
    set((state) => ({
      selectedStepId: stepId,
      selectedStep: state.project.flow.steps.find((step) => step.id === stepId)
    }))
}));
