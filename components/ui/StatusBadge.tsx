import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

export type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  tone?: StatusTone;
};

export function StatusBadge({
  children,
  className,
  tone = "neutral",
  ...props
}: StatusBadgeProps) {
  return (
    <span className={cn("ui-status-badge", `ui-status-badge--${tone}`, className)} {...props}>
      <span className="ui-status-badge__dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
