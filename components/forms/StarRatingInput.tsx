"use client";

import type { KeyboardEvent } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type StarRatingInputProps = {
  describedBy?: string;
  error?: boolean;
  id: string;
  labelledBy: string;
  max?: number;
  name: string;
  onChange: (rating: number) => void;
  required?: boolean;
  value: number;
};

export function StarRatingInput({
  describedBy,
  error = false,
  id,
  labelledBy,
  max = 5,
  name,
  onChange,
  required = false,
  value
}: StarRatingInputProps) {
  const normalizedValue = Math.max(0, Math.min(value, max));

  function selectRating(rating: number) {
    onChange(rating);

    window.requestAnimationFrame(() => {
      document.getElementById(`${id}-option-${rating}`)?.focus();
    });
  }

  function moveRating(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();

    if (event.key === "Home") {
      selectRating(1);
      return;
    }

    if (event.key === "End") {
      selectRating(max);
      return;
    }

    const direction =
      event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
    const current = normalizedValue || 1;
    selectRating(Math.max(1, Math.min(max, current + direction)));
  }

  return (
    <>
      <input id={id} name={name} type="hidden" value={normalizedValue || ""} />
      <div
        aria-describedby={describedBy}
        aria-invalid={error}
        aria-labelledby={labelledBy}
        aria-required={required}
        className={cn("feedback-rating-input", error && "has-error")}
        onKeyDown={moveRating}
        role="radiogroup"
      >
        {Array.from({ length: max }, (_, index) => {
          const rating = index + 1;
          const isActive = rating <= normalizedValue;

          return (
            <button
              aria-checked={normalizedValue === rating}
              aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
              className={cn(
                "feedback-rating-input__button",
                isActive && "is-active"
              )}
              data-feedback-rating-button
              id={`${id}-option-${rating}`}
              key={rating}
              onClick={() => onChange(rating)}
              role="radio"
              tabIndex={
                normalizedValue === rating || (normalizedValue === 0 && rating === 1)
                  ? 0
                  : -1
              }
              type="button"
            >
              <Star aria-hidden="true" className="feedback-rating-input__icon" />
            </button>
          );
        })}
      </div>
    </>
  );
}
