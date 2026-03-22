import type { ReactNode } from "react";

export function AppShell({
  left,
  center,
  right,
  bottom,
  top
}: {
  top: ReactNode;
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  bottom: ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <div className="border-b border-slate-800">{top}</div>
      <div className="grid min-h-0 flex-1 grid-cols-[320px_minmax(0,1fr)_380px]">
        <div className="min-h-0 border-r border-slate-800">{left}</div>
        <div className="min-h-0 border-r border-slate-800">{center}</div>
        <div className="min-h-0">{right}</div>
      </div>
      <div className="h-[280px] border-t border-slate-800">{bottom}</div>
    </div>
  );
}
