import { useEffect, useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { CommandLibrary } from "../components/command-library/CommandLibrary";
import { StepList } from "../components/step-list/StepList";
import { StepInspector } from "../components/inspector/StepInspector";
import { RunConsole } from "../components/console/RunConsole";
import { JsonPreview } from "../components/preview/JsonPreview";
import { Tabs } from "../components/ui/tabs";
import { ProjectToolbar } from "../features/project/ProjectToolbar";
import { ProjectSettingsPanel } from "../features/project/ProjectSettingsPanel";
import { useRuntimeStore } from "../stores/runtimeStore";

export function App() {
  const initialize = useRuntimeStore((state) => state.initialize);
  const [bottomTab, setBottomTab] = useState("console");

  useEffect(() => {
    console.info("[renderer][App] mount -> initialize runtime store");

    try {
      initialize();
      console.info("[renderer][App] runtime store initialized");
    } catch (error) {
      console.error("[renderer][App] initialize failed", error);
      throw error;
    }

    return () => {
      console.info("[renderer][App] unmount");
    };
  }, [initialize]);

  return (
    <AppShell
      top={<ProjectToolbar />}
      left={
        <div className="flex h-full flex-col">
          <ProjectSettingsPanel />
          <div className="min-h-0 flex-1 border-t border-slate-800">
            <CommandLibrary />
          </div>
        </div>
      }
      center={<StepList />}
      right={<StepInspector />}
      bottom={
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-800 px-4 py-3">
            <Tabs
              tabs={[
                { id: "console", label: "Run Console" },
                { id: "json", label: "Flow JSON Preview" }
              ]}
              value={bottomTab}
              onChange={setBottomTab}
            />
          </div>
          <div className="min-h-0 flex-1">
            {bottomTab === "console" ? <RunConsole /> : <JsonPreview />}
          </div>
        </div>
      }
    />
  );
}
