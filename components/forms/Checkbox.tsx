import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, ...props }, ref) => (
    <label className={cn("ui-checkbox", className)}>
      <input ref={ref} type="checkbox" {...props} />
      <span className="ui-checkbox__box" aria-hidden="true" />
      {label ? <span className="ui-checkbox__label">{label}</span> : null}
    </label>
  )
);

Checkbox.displayName = "Checkbox";
