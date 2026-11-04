"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { ActionLink, IconButton } from "@/components/ui";
import { Menu, X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";
import { SocialIcon } from "./SocialIcon";
import {
  getInTouchHref,
  primaryNavigation,
  publicContactDetails,
  serviceNavigation,
  socialNavigation
} from "./navigation-data";

type MobileNavigationProps = {
  pathname: string;
};

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNavigation({ pathname }: MobileNavigationProps) {
  const menuId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = useCallback((restoreFocus = true) => {
    setIsOpen(false);

    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        toggleButtonRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    document.addEventListener("keydown", closeOnEscape);

    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [closeMenu, isOpen]);

  useEffect(() => {
    document.body.classList.toggle("has-open-mobile-menu", isOpen);

    return () => document.body.classList.remove("has-open-mobile-menu");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const animationFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [isOpen]);

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) ?? []
    ).filter((element) => element.getClientRects().length > 0);

    const firstElement = focusableElements[0];
    const lastElement = focusableElements.at(-1);

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <div className="mobile-nav">
      <IconButton
        aria-controls={menuId}
        aria-expanded={isOpen}
        className="mobile-nav__toggle"
        icon={<Menu />}
        label="Open navigation menu"
        ref={toggleButtonRef}
        onClick={() => setIsOpen(true)}
        variant="secondary"
      />
      <div
        aria-hidden={!isOpen}
        aria-label="Mobile navigation menu"
        aria-modal={isOpen}
        className={cn("mobile-nav__panel", isOpen && "is-open")}
        id={menuId}
        inert={!isOpen}
        onKeyDown={handlePanelKeyDown}
        ref={panelRef}
        role="dialog"
      >
        <div className="mobile-nav__bar">
          <BrandMark compact inverted />
          <IconButton
            className="mobile-nav__close"
            icon={<X />}
            label="Close navigation menu"
            onClick={() => closeMenu()}
            ref={closeButtonRef}
            variant="accent"
          />
        </div>
        <nav aria-label="Mobile navigation" className="mobile-nav__links">
          {primaryNavigation.map((item) => (
            <Link
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
              className="mobile-nav__link"
              href={item.href}
              key={item.href}
              onClick={() => closeMenu(false)}
              prefetch={false}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-nav__services" aria-label="Services">
          {serviceNavigation.map((item) => (
            <Link
              className="mobile-nav__service"
              href={item.href}
              key={item.href}
              onClick={() => closeMenu(false)}
              prefetch={false}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="mobile-nav__footer">
          <ActionLink href={getInTouchHref} onClick={() => closeMenu(false)} variant="accent">
            Get in Touch
          </ActionLink>
          <p>{publicContactDetails.phone}</p>
          <div className="mobile-nav__socials" aria-label="Social links">
            {socialNavigation.map((item) => (
              <Link
                aria-label={`Visit Exacta on ${item.label}`}
                className="social-icon-link"
                href={item.href}
                key={item.href}
                prefetch={false}
                rel="noreferrer"
                target="_blank"
              >
                <SocialIcon label={item.label} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
