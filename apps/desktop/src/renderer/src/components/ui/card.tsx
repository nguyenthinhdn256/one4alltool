import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Card({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("rounded-xl border border-slate-800 bg-slate-900/70 shadow-sm", className)}>{children}</div>;
}

export function CardHeader({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("border-b border-slate-800 px-4 py-3", className)}>{children}</div>;
}

export function CardTitle({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <h3 className={cn("text-sm font-semibold text-slate-100", className)}>{children}</h3>;
}

export function CardContent({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("p-4", className)}>{children}</div>;
}
