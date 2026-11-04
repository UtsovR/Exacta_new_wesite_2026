import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ValidationMessage } from "./ValidationMessage";

export type FormFieldProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  id: string;
  label: ReactNode;
  required?: boolean;
};

export function FormField({
  children,
  className,
  error,
  hint,
  id,
  label,
  required = false,
  ...props
}: FormFieldProps) {
  return (
    <div className={cn("ui-form-field", className)} {...props}>
      <label className="ui-form-field__label" htmlFor={id}>
        <span>{label}</span>
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {hint ? (
        <p className="ui-form-field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? <ValidationMessage id={`${id}-error`}>{error}</ValidationMessage> : null}
    </div>
  );
}
