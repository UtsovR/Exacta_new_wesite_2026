import {
  buildCloudinaryVideoPosterUrl,
  buildCloudinaryVideoUrl,
  getResponsiveCloudinaryImage
} from "@/lib/cloudinary/delivery";

export type OptimizedImageProps = {
  alt: string;
  className?: string;
  fetchPriority?: "auto" | "high" | "low";
  loading?: "eager" | "lazy";
  publicId?: string | null;
  sizes: string;
  src?: string | null;
  widths?: number[];
};

export type OptimizedVideoProps = {
  ariaLabel: string;
  className?: string;
  publicId?: string | null;
  src?: string | null;
  width?: number;
};

export function OptimizedImage({
  alt,
  className,
  fetchPriority = "auto",
  loading = "lazy",
  publicId,
  sizes,
  src,
  widths
}: OptimizedImageProps) {
  const image = getResponsiveCloudinaryImage({
    assetUrl: src,
    publicId,
    sizes,
    widths
  });

  return (
    <picture className={className} data-optimized-media="image">
      {image.srcSet ? <source sizes={image.sizes} srcSet={image.srcSet} /> : null}
      <img
        alt={alt}
        decoding="async"
        fetchPriority={fetchPriority}
        loading={loading}
        src={image.src}
      />
    </picture>
  );
}

export function OptimizedVideo({
  ariaLabel,
  className,
  publicId,
  src,
  width = 1280
}: OptimizedVideoProps) {
  const videoSrc = buildCloudinaryVideoUrl({
    assetUrl: src,
    publicId,
    width
  });
  const posterSrc = buildCloudinaryVideoPosterUrl({
    assetUrl: src,
    publicId,
    width
  });

  return (
    <video
      aria-label={ariaLabel}
      className={className}
      data-analytics-video="true"
      loop
      muted
      playsInline
      poster={posterSrc || undefined}
      preload="metadata"
      src={videoSrc}
    />
  );
}
