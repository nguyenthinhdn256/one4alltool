import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { getCommandDefinitions } from "@one4all/command-registry";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { useProjectStore } from "../../stores/projectStore";

export function CommandLibrary() {
  const [search, setSearch] = useState("");
  const addStep = useProjectStore((state) => state.addStep);
  const commands = useMemo(() => {
    return getCommandDefinitions().filter((command) => {
      const normalized = `${command.displayName} ${command.description} ${command.category}`.toLowerCase();
      return normalized.includes(search.toLowerCase());
    });
  }, [search]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-800 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Command Library</h2>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3">
          <Search className="h-4 w-4 text-slate-500" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="border-0 bg-transparent px-0 focus:border-transparent"
            placeholder="Search commands"
          />
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto p-4">
        {commands.map((command) => (
          <Card key={command.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{command.displayName}</CardTitle>
                  <p className="mt-1 text-xs text-slate-400">{command.description}</p>
                </div>
                <Badge>{command.category}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {command.platformSupport.map((platform) => (
                  <Badge key={platform}>{platform}</Badge>
                ))}
              </div>
              <Button className="w-full" onClick={() => addStep(command.id)}>
                Add Step
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
