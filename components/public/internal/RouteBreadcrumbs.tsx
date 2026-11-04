"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "@/components/ui/icons";

const routeLabels: Record<string, string> = {
  "about": "About",
  "case-studies": "Case Studies",
  "contact": "Contact",
  "directors-desk": "Director's Desk",
  "feedback": "Feedback",
  "get-in-touch": "Get in Touch",
  "privacy-policy": "Privacy Policy",
  "process": "Our Process",
  "services": "Services",
  "team": "Team",
  "terms-and-conditions": "Terms and Conditions",
  "work": "Our Work"
};

function labelForSegment(segment: string) {
  return (
    routeLabels[segment] ??
    segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

export function RouteBreadcrumbs() {
  const pathname = usePathname();

  if (!pathname || pathname === "/" || pathname.startsWith("/admin")) {
    return null;
  }

  const segments = pathname.split("/").filter(Boolean);
  const items = segments.map((segment, index) => ({
    href: `/${segments.slice(0, index + 1).join("/")}`,
    label: labelForSegment(segment)
  }));

  return (
    <nav aria-label="Breadcrumb" className="route-breadcrumbs exacta-container">
      <ol>
        <li>
          <Link href="/" prefetch={false}>Home</Link>
        </li>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li key={item.href}>
              <ChevronRight aria-hidden="true" />
              {isCurrent ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href} prefetch={false}>{item.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
