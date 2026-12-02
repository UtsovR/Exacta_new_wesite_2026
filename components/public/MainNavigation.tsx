"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ActionLink } from "@/components/ui";
import { ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";
import { MobileNavigation } from "./MobileNavigation";
import {
  getInTouchHref,
  primaryNavigation,
  serviceNavigation
} from "./navigation-data";

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MainNavigation() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 12);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={cn("public-header", isScrolled && "is-scrolled")}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <nav aria-label="Main navigation" className="public-nav">
        <BrandMark priority />
        <div className="public-nav__links" aria-label="Primary">
          {primaryNavigation.map((item) => {
            if (item.href === "/services") {
              return (
                <details className="public-nav__dropdown" key={item.href}>
                  <summary
                    aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                    className="public-nav__link"
                  >
                    <span>{item.label}</span>
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <div className="public-nav__dropdown-panel">
                    {serviceNavigation.map((service) => (
                      <Link
                        aria-current={
                          isActivePath(pathname, service.href) ? "page" : undefined
                        }
                        className="public-nav__dropdown-link"
                        href={service.href}
                        key={service.href}
                        prefetch={false}
                      >
                        {service.label}
                      </Link>
                    ))}
                  </div>
                </details>
              );
            }

            return (
              <Link
                aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                className="public-nav__link"
                href={item.href}
                key={item.href}
                prefetch={false}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="public-nav__actions">
          <ActionLink href={getInTouchHref} size="sm" variant="accent">
            Get in Touch
          </ActionLink>
          <MobileNavigation pathname={pathname} />
        </div>
      </nav>
    </header>
  );
}
