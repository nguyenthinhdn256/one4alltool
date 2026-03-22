import { Badge } from "../ui/badge";
import { useRuntimeStore } from "../../stores/runtimeStore";

const levelStyles = {
  info: "border-slate-700 text-slate-200",
  warn: "border-amber-500 text-amber-300",
  error: "border-red-500 text-red-300"
};

export function RunConsole() {
  const { logs, status, activeRunId, variables } = useRuntimeStore();

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Run Console</h2>
            <p className="mt-1 text-xs text-slate-400">Run ID: {activeRunId ?? "—"}</p>
          </div>
          <Badge>{status}</Badge>
        </div>

        <div className="space-y-2 overflow-y-auto p-4">
          {logs.length === 0 ? (
            <div className="text-sm text-slate-500">Logs will appear here when the flow runs.</div>
          ) : null}
          {logs.map((log) => (
            <div key={log.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="mb-2 flex items-center gap-2">
                <Badge className={levelStyles[log.level]}>{log.level}</Badge>
                <span className="text-xs text-slate-500">{log.timestamp}</span>
                {log.stepId ? <span className="text-xs text-slate-500">step: {log.stepId}</span> : null}
              </div>
              <p className="text-sm text-slate-100">{log.message}</p>
              {log.detail ? (
                <pre className="mt-2 overflow-x-auto rounded-md bg-slate-900 p-2 text-xs text-slate-400">
                  {JSON.stringify(log.detail, null, 2)}
                </pre>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="border-l border-slate-800">
        <div className="border-b border-slate-800 px-4 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Variable Manager</h2>
          <p className="mt-1 text-xs text-slate-400">Runtime variables resolved during execution.</p>
        </div>
        <div className="space-y-3 overflow-y-auto p-4">
          {Object.keys(variables).length === 0 ? (
            <div className="text-sm text-slate-500">No runtime variables yet.</div>
          ) : null}
          {Object.entries(variables).map(([name, value]) => (
            <div key={name} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500">{name}</p>
              <p className="mt-1 break-all text-sm text-slate-100">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
