import Link from "next/link";
import { cn } from "@/lib/utils";
import { ExactaLogo } from "./ExactaLogo";

export type BrandMarkProps = {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
  priority?: boolean;
};

export function BrandMark({
  className,
  compact = false,
  inverted = false,
  priority = false
}: BrandMarkProps) {
  return (
    <Link
      aria-label="Exacta Web Solution home"
      className={cn(
        "brand-mark",
        compact && "brand-mark--compact",
        inverted && "brand-mark--inverted",
        className
      )}
      href="/"
      prefetch={false}
    >
      <ExactaLogo priority={priority} />
    </Link>
  );
}
