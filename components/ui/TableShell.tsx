import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TableShellProps = ComponentPropsWithoutRef<"div"> & {
  caption?: ReactNode;
};

export function TableShell({ caption, children, className, ...props }: TableShellProps) {
  return (
    <div className={cn("ui-table-shell", className)} {...props}>
      <table className="ui-table">
        {caption ? <caption>{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}
