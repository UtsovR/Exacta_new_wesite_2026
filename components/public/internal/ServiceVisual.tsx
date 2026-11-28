import Image, { type StaticImageData } from "next/image";
import googleAdsImage from "@/image_assets/google-ads.webp";
import googleBusinessProfileImage from "@/image_assets/google-business-profile.webp";
import graphicDesignImage from "@/image_assets/graphic-design.webp";
import localRankingImage from "@/image_assets/local-ranking.webp";
import metaAdsImage from "@/image_assets/meta-ads.webp";
import socialMediaMarketingImage from "@/image_assets/social-media-marketing.webp";
import videographyImage from "@/image_assets/videography.webp";
import webDevelopmentImage from "@/image_assets/web-development.webp";
import type { ServiceDetail } from "@/features/public-content";

const serviceImages: Record<string, StaticImageData> = {
  "google-ads": googleAdsImage,
  "google-business-profile": googleBusinessProfileImage,
  "graphic-design": graphicDesignImage,
  "local-ranking": localRankingImage,
  "meta-ads": metaAdsImage,
  "social-media-marketing": socialMediaMarketingImage,
  videography: videographyImage,
  "web-development": webDevelopmentImage
};

export type ServiceVisualProps = {
  className?: string;
  priority?: boolean;
  service: Pick<ServiceDetail, "slug" | "title">;
  sizes?: string;
};

export function ServiceVisual({
  className,
  priority = false,
  service,
  sizes = "(min-width: 80rem) 38vw, (min-width: 48rem) 50vw, 100vw"
}: ServiceVisualProps) {
  const image = serviceImages[service.slug];

  if (!image) {
    return null;
  }

  return (
    <div className={["service-visual", className].filter(Boolean).join(" ")}>
      <Image
        alt={`${service.title} by Exacta Web Solution`}
        fill
        priority={priority}
        sizes={sizes}
        src={image}
      />
    </div>
  );
}
