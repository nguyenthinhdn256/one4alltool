import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Badge({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-slate-700 px-2 py-1 text-xs font-medium text-slate-200",
        className
      )}
    >
      {children}
    </span>
  );
}
