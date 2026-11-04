import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import type { ButtonVariant } from "./Button";

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;
  label: string;
  variant?: ButtonVariant;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, icon, label, type = "button", variant = "secondary", ...props }, ref) => (
    <button
      ref={ref}
      aria-label={label}
      className={cn("ui-icon-button", `ui-icon-button--${variant}`, className)}
      type={type}
      {...props}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  )
);

IconButton.displayName = "IconButton";
