import Image from "next/image";
import logo from "@/logo/logo.png";
import { cn } from "@/lib/utils";

export function ExactaLogo({
  className,
  priority = false
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      alt="Exacta Web Solution"
      className={cn("exacta-logo", className)}
      placeholder="empty"
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? "eager" : "lazy"}
      sizes="(min-width: 48rem) 150px, 120px"
      src={logo}
    />
  );
}
