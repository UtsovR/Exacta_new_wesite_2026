import Link from "next/link";
import type { LinkProps } from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ButtonSize, ButtonVariant } from "./Button";

export type ActionLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> &
  Pick<LinkProps, "href" | "prefetch" | "replace" | "scroll"> & {
    fullWidth?: boolean;
    leadingIcon?: ReactNode;
    size?: ButtonSize;
    trailingIcon?: ReactNode;
    variant?: ButtonVariant;
  };

export function ActionLink({
  children,
  className,
  fullWidth = false,
  leadingIcon,
  prefetch = false,
  size = "md",
  trailingIcon,
  variant = "primary",
  ...props
}: ActionLinkProps) {
  return (
    <Link
      className={cn(
        "ui-button",
        "ui-action-link",
        `ui-button--${variant}`,
        `ui-button--${size}`,
        fullWidth && "ui-button--full",
        className
      )}
      prefetch={prefetch}
      {...props}
    >
      {leadingIcon ? (
        <span className="ui-button__icon" aria-hidden="true">
          {leadingIcon}
        </span>
      ) : null}
      <span className="ui-button__label">{children}</span>
      {trailingIcon ? (
        <span className="ui-button__icon" aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </Link>
  );
}
