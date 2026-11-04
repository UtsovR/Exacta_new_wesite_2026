import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ValidationMessageProps = HTMLAttributes<HTMLParagraphElement> & {
  children: ReactNode;
};

export function ValidationMessage({
  children,
  className,
  ...props
}: ValidationMessageProps) {
  return (
    <p className={cn("ui-validation-message", className)} role="alert" {...props}>
      {children}
    </p>
  );
}
