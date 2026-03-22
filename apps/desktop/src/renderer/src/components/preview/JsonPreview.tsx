import { useProjectStore } from "../../stores/projectStore";

export function JsonPreview() {
  const project = useProjectStore((state) => state.project);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Flow JSON Preview</h2>
        <p className="mt-1 text-xs text-slate-400">Real-time project and flow state.</p>
      </div>
      <pre className="min-h-0 flex-1 overflow-auto p-4 text-xs text-slate-300">
        {JSON.stringify(project, null, 2)}
      </pre>
    </div>
  );
}
