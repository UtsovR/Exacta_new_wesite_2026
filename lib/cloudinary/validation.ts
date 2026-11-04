import type { MediaAssetType } from "@/lib/supabase";

export const publicImageMimeTypes = [
  "image/avif",
  "image/jpeg",
  "image/png",
  "image/webp"
] as const;

export const publicVideoMimeTypes = [
  "video/mp4",
  "video/quicktime",
  "video/webm"
] as const;

export const privateDocumentMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
] as const;

export const mediaSizeLimits = {
  document: 10 * 1024 * 1024,
  embed: 0,
  image: 8 * 1024 * 1024,
  video: 150 * 1024 * 1024
} as const satisfies Record<MediaAssetType, number>;

const maxMediaDimension = 8000;
const maxImagePixels = 48_000_000;

export type PublicMediaValidationInput = {
  altText?: string | null;
  assetType: MediaAssetType;
  fileSize?: number | null;
  height?: number | null;
  mimeType?: string | null;
  width?: number | null;
};

export type PublicMediaValidationResult = {
  issues: string[];
  ok: boolean;
};

export function getCloudinaryResourceType(assetType: MediaAssetType) {
  if (assetType === "video") {
    return "video";
  }

  if (assetType === "document") {
    return "raw";
  }

  return "image";
}

export function isAllowedPublicMimeType(
  assetType: MediaAssetType,
  mimeType: string | null | undefined
) {
  if (assetType === "image") {
    return publicImageMimeTypes.includes(
      mimeType as (typeof publicImageMimeTypes)[number]
    );
  }

  if (assetType === "video") {
    return publicVideoMimeTypes.includes(
      mimeType as (typeof publicVideoMimeTypes)[number]
    );
  }

  if (assetType === "document") {
    return privateDocumentMimeTypes.includes(
      mimeType as (typeof privateDocumentMimeTypes)[number]
    );
  }

  return assetType === "embed";
}

export function isSafeRemoteMediaUrl(value: string | null | undefined) {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validatePublicMediaInput({
  altText,
  assetType,
  fileSize,
  height,
  mimeType,
  width
}: PublicMediaValidationInput): PublicMediaValidationResult {
  const issues: string[] = [];
  const isPublicVisual = assetType === "image" || assetType === "video";

  if (isPublicVisual && !altText?.trim()) {
    issues.push("Alt text is required for public images and videos.");
  }

  if (assetType !== "embed" && mimeType && !isAllowedPublicMimeType(assetType, mimeType)) {
    issues.push(`Unsupported ${assetType} file type.`);
  }

  if (assetType !== "embed") {
    const limit = mediaSizeLimits[assetType];

    if (typeof fileSize !== "number" || fileSize <= 0) {
      issues.push("File size is required.");
    } else if (fileSize > limit) {
      issues.push(`${assetType} file is larger than the approved limit.`);
    }
  }

  if (width || height) {
    if (!width || !height || width <= 0 || height <= 0) {
      issues.push("Both media width and height are required when dimensions are provided.");
    } else if (width > maxMediaDimension || height > maxMediaDimension) {
      issues.push("Media dimensions exceed the approved maximum.");
    } else if (assetType === "image" && width * height > maxImagePixels) {
      issues.push("Image pixel count exceeds the approved maximum.");
    }
  }

  return {
    issues,
    ok: issues.length === 0
  };
}
