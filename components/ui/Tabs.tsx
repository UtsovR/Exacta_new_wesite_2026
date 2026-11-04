"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export type TabItem = {
  content: ReactNode;
  disabled?: boolean;
  id: string;
  label: ReactNode;
};

export type TabsProps = {
  ariaLabel: string;
  className?: string;
  defaultValue?: string;
  items: TabItem[];
};

export function Tabs({ ariaLabel, className, defaultValue, items }: TabsProps) {
  const baseId = useId();
  const enabledItems = useMemo(
    () => items.filter((item) => !item.disabled),
    [items]
  );
  const initialValue = defaultValue ?? enabledItems[0]?.id ?? items[0]?.id;
  const [activeValue, setActiveValue] = useState(initialValue);

  function focusTab(nextId: string) {
    setActiveValue(nextId);
    document.getElementById(`${baseId}-${nextId}-tab`)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, itemId: string) {
    const currentIndex = enabledItems.findIndex((item) => item.id === itemId);

    if (currentIndex < 0) {
      return;
    }

    const lastIndex = enabledItems.length - 1;
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    } else {
      return;
    }

    event.preventDefault();
    focusTab(enabledItems[nextIndex].id);
  }

  return (
    <div className={cn("ui-tabs", className)} data-tab-transition>
      <div aria-label={ariaLabel} className="ui-tabs__list" role="tablist">
        {items.map((item) => {
          const isSelected = item.id === activeValue;

          return (
            <button
              aria-controls={`${baseId}-${item.id}-panel`}
              aria-selected={isSelected}
              className="ui-tabs__tab"
              disabled={item.disabled}
              id={`${baseId}-${item.id}-tab`}
              key={item.id}
              onClick={() => setActiveValue(item.id)}
              onKeyDown={(event) => handleKeyDown(event, item.id)}
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          aria-labelledby={`${baseId}-${item.id}-tab`}
          className="ui-tabs__panel"
          data-active={item.id === activeValue}
          hidden={item.id !== activeValue}
          id={`${baseId}-${item.id}-panel`}
          key={item.id}
          role="tabpanel"
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
