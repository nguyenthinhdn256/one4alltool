import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Checkbox } from "../../components/ui/checkbox";
import { Textarea } from "../../components/ui/textarea";
import { useProjectStore } from "../../stores/projectStore";

export function ProjectSettingsPanel() {
  const { project, updateProjectMetadata, updateProjectSettings } = useProjectStore();

  return (
    <div className="p-4">
      <Card>
        <CardHeader>
          <CardTitle>Project Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Project Name</Label>
            <Input
              value={project.metadata.name}
              onChange={(event) => updateProjectMetadata({ name: event.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={project.metadata.description}
              onChange={(event) => updateProjectMetadata({ description: event.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Artifacts Directory</Label>
            <Input
              value={project.settings.runtime.artifactsDir}
              onChange={(event) =>
                updateProjectSettings({
                  runtime: {
                    ...project.settings.runtime,
                    artifactsDir: event.target.value
                  }
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Browser Timeout (ms)</Label>
            <Input
              type="number"
              value={project.settings.browser.timeoutMs}
              onChange={(event) =>
                updateProjectSettings({
                  browser: {
                    ...project.settings.browser,
                    timeoutMs: Number(event.target.value)
                  }
                })
              }
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300">
            <Checkbox
              checked={project.settings.browser.headless}
              onChange={(event) =>
                updateProjectSettings({
                  browser: {
                    ...project.settings.browser,
                    headless: event.target.checked
                  }
                })
              }
            />
            Headless Browser
          </label>
        </CardContent>
      </Card>
    </div>
  );
}
