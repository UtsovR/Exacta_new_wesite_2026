import "server-only";

import { createHash } from "node:crypto";
import { normalizeTextInput, truncateText } from "@/lib/security";
import {
  getCloudinaryConfig,
  getCloudinaryMissingMessage,
  getCloudinaryUploadFolder,
  isCloudinaryUploadPurpose,
  type CloudinaryConfig,
  type CloudinaryUploadPurpose
} from "./config";
import {
  getCloudinaryResourceType,
  validatePublicMediaInput
} from "./validation";
import type { MediaAssetType } from "@/lib/supabase";

type SignableCloudinaryValue = boolean | number | string | undefined;

export type CloudinarySignatureParams = Record<string, SignableCloudinaryValue>;

export type CloudinaryUploadSignatureInput = {
  altText?: string | null;
  assetType: MediaAssetType;
  caption?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  height?: number | null;
  mimeType?: string | null;
  purpose?: string | null;
  width?: number | null;
};

export type SignedCloudinaryUpload =
  | {
      apiKey: string;
      cloudName: string;
      context: string;
      folder: string;
      ok: true;
      publicId: string;
      resourceType: "image" | "raw" | "video";
      signature: string;
      tags: string;
      timestamp: number;
      uploadUrl: string;
    }
  | {
      issues: string[];
      message: string;
      ok: false;
    };

function serializeSignatureValue(value: SignableCloudinaryValue) {
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

export function signCloudinaryUploadParams(
  params: CloudinarySignatureParams,
  apiSecret: string
) {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${serializeSignatureValue(value)}`)
    .join("&");

  return createHash("sha1")
    .update(`${payload}${apiSecret}`)
    .digest("hex");
}

function sanitizePublicIdPart(value: string) {
  return value
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function getContextValue(altText: string, caption: string | null) {
  const safeAlt = altText.replace(/[=|]/g, " ").trim();
  const safeCaption = caption?.replace(/[=|]/g, " ").trim();

  return safeCaption ? `alt=${safeAlt}|caption=${safeCaption}` : `alt=${safeAlt}`;
}

function getPurpose(value: string | null | undefined): CloudinaryUploadPurpose {
  return isCloudinaryUploadPurpose(value) ? value : "portfolio";
}

export function createSignedCloudinaryUpload(
  input: CloudinaryUploadSignatureInput,
  config: CloudinaryConfig = getCloudinaryConfig(),
  now = () => Math.floor(Date.now() / 1000)
): SignedCloudinaryUpload {
  if (!config.isConfigured) {
    return {
      issues: config.missing,
      message: getCloudinaryMissingMessage(config) ?? "Cloudinary is not configured.",
      ok: false
    };
  }

  const altText = truncateText(
    normalizeTextInput(String(input.altText ?? "")),
    240
  );
  const caption = truncateText(
    normalizeTextInput(String(input.caption ?? "")),
    400
  );
  const validation = validatePublicMediaInput({
    altText,
    assetType: input.assetType,
    fileSize: input.fileSize,
    height: input.height,
    mimeType: input.mimeType,
    width: input.width
  });

  if (!validation.ok) {
    return {
      issues: validation.issues,
      message: "Media upload request did not pass validation.",
      ok: false
    };
  }

  const purpose = getPurpose(input.purpose);
  const folder = getCloudinaryUploadFolder(purpose);
  const resourceType = getCloudinaryResourceType(input.assetType);
  const timestamp = now();
  const fileStem = sanitizePublicIdPart(input.fileName ?? input.assetType);
  const publicId = `${folder}/${fileStem || input.assetType}-${timestamp}`;
  const context = getContextValue(altText, caption || null);
  const tags = `exacta,${purpose},${input.assetType}`;
  const signatureParams = {
    context,
    folder,
    public_id: publicId,
    tags,
    timestamp
  } satisfies CloudinarySignatureParams;

  return {
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    context,
    folder,
    ok: true,
    publicId,
    resourceType,
    signature: signCloudinaryUploadParams(signatureParams, config.apiSecret),
    tags,
    timestamp,
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/${resourceType}/upload`
  };
}
