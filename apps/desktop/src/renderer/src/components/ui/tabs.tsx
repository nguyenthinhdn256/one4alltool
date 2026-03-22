import { cn } from "../../lib/cn";

export interface TabItem {
  id: string;
  label: string;
}

export function Tabs({
  tabs,
  value,
  onChange
}: {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={cn(
            "rounded-md px-3 py-2 text-sm transition",
            value === tab.id ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
          )}
          onClick={() => onChange(tab.id)}
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
