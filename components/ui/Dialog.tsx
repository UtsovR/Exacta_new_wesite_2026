import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type DialogProps = Omit<ComponentPropsWithoutRef<"dialog">, "children" | "title"> & {
  actions?: ReactNode;
  children: ReactNode;
  description?: ReactNode;
  title: ReactNode;
};

export function Dialog({
  actions,
  children,
  className,
  description,
  title,
  ...props
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className={cn("ui-dialog", className)}
      {...props}
    >
      <div className="ui-dialog__panel">
        <header className="ui-dialog__header">
          <h2 className="ui-dialog__title" id={titleId}>
            {title}
          </h2>
          {description ? (
            <p className="ui-dialog__description" id={descriptionId}>
              {description}
            </p>
          ) : null}
        </header>
        <div className="ui-dialog__body">{children}</div>
        {actions ? <footer className="ui-dialog__actions">{actions}</footer> : null}
      </div>
    </dialog>
  );
}
