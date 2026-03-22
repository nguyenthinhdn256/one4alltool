import * as React from "react";
import { cn } from "../../lib/cn";

export function Checkbox({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="checkbox"
      className={cn("h-4 w-4 rounded border border-slate-700 bg-slate-900 accent-blue-600", className)}
      {...props}
    />
  );
}
