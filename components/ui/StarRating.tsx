import type { HTMLAttributes } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type StarRatingProps = HTMLAttributes<HTMLDivElement> & {
  max?: number;
  rating: number;
};

export function StarRating({
  className,
  max = 5,
  rating,
  ...props
}: StarRatingProps) {
  const normalizedRating = Math.max(0, Math.min(rating, max));
  const roundedRating = Math.round(normalizedRating);

  return (
    <div
      aria-label={`${normalizedRating} out of ${max} stars`}
      className={cn("ui-star-rating", className)}
      role="img"
      {...props}
    >
      {Array.from({ length: max }, (_, index) => {
        const isFilled = index < roundedRating;

        return (
          <Star
            aria-hidden="true"
            className={cn("ui-star-rating__icon", isFilled && "is-filled")}
            key={index}
          />
        );
      })}
    </div>
  );
}
