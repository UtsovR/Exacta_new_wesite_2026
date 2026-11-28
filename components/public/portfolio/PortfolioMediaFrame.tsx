import type { PortfolioAsset } from "@/features/portfolio";
import { OptimizedImage, OptimizedVideo } from "@/components/public/OptimizedMedia";

export type PortfolioMediaFrameProps = {
  asset: PortfolioAsset;
  className?: string;
  priority?: boolean;
  videoApproved?: boolean;
};

export function PortfolioMediaFrame({
  asset,
  className,
  priority = false,
  videoApproved = false
}: PortfolioMediaFrameProps) {
  const classNames = ["portfolio-media", className].filter(Boolean).join(" ");

  if (asset.type === "video" && asset.src && videoApproved) {
    return (
      <OptimizedVideo
        ariaLabel={asset.alt}
        className={classNames}
        src={asset.src}
      />
    );
  }

  if (asset.type === "image" && asset.src) {
    return (
      <div className={`${classNames} portfolio-media--image`}>
        <OptimizedImage
          alt={asset.alt}
          className="portfolio-media__picture"
          fetchPriority={priority ? "high" : "auto"}
          loading={priority ? "eager" : "lazy"}
          sizes="(min-width: 80rem) 38vw, (min-width: 48rem) 50vw, 100vw"
          src={asset.src}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={asset.alt}
      className={`${classNames} portfolio-media--placeholder`}
      role="img"
    >
      <span>{asset.label}</span>
    </div>
  );
}
