import { getCloudinaryCloudName } from "./config";

export type CloudinaryImageDeliveryInput = {
  assetUrl?: string | null;
  cloudName?: string | null;
  height?: number;
  publicId?: string | null;
  quality?: "auto" | number;
  width?: number;
};

export type ResponsiveCloudinaryImageInput = CloudinaryImageDeliveryInput & {
  sizes: string;
  widths?: number[];
};

export type CloudinaryVideoDeliveryInput = {
  assetUrl?: string | null;
  cloudName?: string | null;
  publicId?: string | null;
  width?: number;
};

const defaultResponsiveWidths = [480, 768, 1024, 1440];

function encodePublicId(publicId: string) {
  return publicId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function compactTransformations(values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(",");
}

function buildImageTransform(width?: number, height?: number, quality: "auto" | number = "auto") {
  return compactTransformations([
    "f_auto",
    `q_${quality}`,
    width ? `w_${width}` : null,
    height ? `h_${height}` : null,
    "c_limit"
  ]);
}

function buildVideoTransform(width?: number) {
  return compactTransformations([
    "f_auto",
    "q_auto",
    width ? `w_${width}` : null,
    width ? "c_limit" : null
  ]);
}

export function isCloudinaryDeliveryUrl(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.hostname === "res.cloudinary.com" && url.pathname.includes("/upload/");
  } catch {
    return false;
  }
}

export function addCloudinaryTransformation(
  assetUrl: string,
  transformation: string
) {
  if (!isCloudinaryDeliveryUrl(assetUrl)) {
    return assetUrl;
  }

  const url = new URL(assetUrl);
  const marker = "/upload/";
  const [prefix, rest] = url.pathname.split(marker);

  url.pathname = `${prefix}${marker}${transformation}/${rest}`;
  return url.toString();
}

export function buildCloudinaryImageUrl({
  assetUrl,
  cloudName = getCloudinaryCloudName(),
  height,
  publicId,
  quality,
  width
}: CloudinaryImageDeliveryInput) {
  const transformation = buildImageTransform(width, height, quality);

  if (publicId && cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/${transformation}/${encodePublicId(publicId)}`;
  }

  return assetUrl ? addCloudinaryTransformation(assetUrl, transformation) : "";
}

export function buildCloudinaryVideoUrl({
  assetUrl,
  cloudName = getCloudinaryCloudName(),
  publicId,
  width
}: CloudinaryVideoDeliveryInput) {
  const transformation = buildVideoTransform(width);

  if (publicId && cloudName) {
    return `https://res.cloudinary.com/${cloudName}/video/upload/${transformation}/${encodePublicId(publicId)}`;
  }

  return assetUrl ? addCloudinaryTransformation(assetUrl, transformation) : "";
}

export function buildCloudinaryVideoPosterUrl({
  assetUrl,
  cloudName = getCloudinaryCloudName(),
  publicId,
  width
}: CloudinaryVideoDeliveryInput) {
  const transformation = compactTransformations([
    "f_auto",
    "q_auto",
    width ? `w_${width}` : null,
    width ? "c_limit" : null,
    "so_auto"
  ]);

  if (publicId && cloudName) {
    return `https://res.cloudinary.com/${cloudName}/video/upload/${transformation}/${encodePublicId(publicId)}.jpg`;
  }

  return assetUrl ? addCloudinaryTransformation(assetUrl, transformation) : "";
}

export function getResponsiveCloudinaryImage({
  assetUrl,
  cloudName,
  height,
  publicId,
  quality,
  sizes,
  width,
  widths = defaultResponsiveWidths
}: ResponsiveCloudinaryImageInput) {
  const uniqueWidths = Array.from(new Set(widths)).sort((left, right) => left - right);
  const srcWidth = width ?? uniqueWidths[Math.max(0, uniqueWidths.length - 1)];
  const src = buildCloudinaryImageUrl({
    assetUrl,
    cloudName,
    height,
    publicId,
    quality,
    width: srcWidth
  });
  const srcSet =
    publicId || isCloudinaryDeliveryUrl(assetUrl)
      ? uniqueWidths
          .map((currentWidth) => {
            const currentUrl = buildCloudinaryImageUrl({
              assetUrl,
              cloudName,
              publicId,
              quality,
              width: currentWidth
            });

            return `${currentUrl} ${currentWidth}w`;
          })
          .join(", ")
      : undefined;

  return {
    sizes,
    src,
    srcSet
  };
}
