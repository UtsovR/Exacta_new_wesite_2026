import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "./StatusBadge";

export type ToastProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  actions?: ReactNode;
  children: ReactNode;
  title?: ReactNode;
  tone?: StatusTone;
};

export function Toast({
  actions,
  children,
  className,
  title,
  tone = "info",
  ...props
}: ToastProps) {
  const role = tone === "danger" ? "alert" : "status";

  return (
    <div
      className={cn("ui-toast", `ui-toast--${tone}`, className)}
      role={role}
      {...props}
    >
      <div className="ui-toast__content">
        {title ? <strong className="ui-toast__title">{title}</strong> : null}
        <div className="ui-toast__message">{children}</div>
      </div>
      {actions ? <div className="ui-toast__actions">{actions}</div> : null}
    </div>
  );
}
