"use server";

import { canManageContent } from "@/features/authentication";
import { getCurrentAdminProfile } from "@/features/authentication/server";
import {
  isCloudinaryUploadPurpose,
  type CloudinaryUploadPurpose
} from "@/lib/cloudinary/config";
import { createSignedCloudinaryUpload } from "@/lib/cloudinary/signing";
import { normalizeTextInput, truncateText } from "@/lib/security";
import type { MediaAssetType } from "@/lib/supabase";

export type CloudinaryUploadActionState =
  | {
      message: string;
      ok: false;
      status:
        | "configuration-required"
        | "invalid"
        | "unauthenticated"
        | "unauthorized";
    }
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
    };

const validAssetTypes = new Set<MediaAssetType>([
  "document",
  "embed",
  "image",
  "video"
]);

function getOptionalText(formData: FormData, name: string, maxLength = 400) {
  const value = truncateText(
    normalizeTextInput(String(formData.get(name) ?? "")),
    maxLength
  );

  return value || null;
}

function getNumber(formData: FormData, name: string) {
  const value = Number(String(formData.get(name) ?? ""));
  return Number.isFinite(value) ? value : null;
}

function getPurpose(value: string | null): CloudinaryUploadPurpose {
  return isCloudinaryUploadPurpose(value) ? value : "portfolio";
}

export async function createCloudinaryUploadSignature(
  formData: FormData
): Promise<CloudinaryUploadActionState> {
  const profile = await getCurrentAdminProfile();

  if (!profile?.is_active) {
    return {
      message: "Admin authentication is required before media upload signing.",
      ok: false,
      status: "unauthenticated"
    };
  }

  if (!canManageContent(profile.role)) {
    return {
      message: "This admin role cannot create public media uploads.",
      ok: false,
      status: "unauthorized"
    };
  }

  const assetType = getOptionalText(formData, "assetType", 30) as
    | MediaAssetType
    | null;

  if (!assetType || !validAssetTypes.has(assetType)) {
    return {
      message: "A supported media type is required.",
      ok: false,
      status: "invalid"
    };
  }

  const signature = createSignedCloudinaryUpload({
    altText: getOptionalText(formData, "altText", 240),
    assetType,
    caption: getOptionalText(formData, "caption", 400),
    fileName: getOptionalText(formData, "fileName", 180),
    fileSize: getNumber(formData, "fileSize"),
    height: getNumber(formData, "height"),
    mimeType: getOptionalText(formData, "mimeType", 120),
    purpose: getPurpose(getOptionalText(formData, "purpose", 30)),
    width: getNumber(formData, "width")
  });

  if (!signature.ok) {
    return {
      message: signature.message,
      ok: false,
      status:
        signature.issues[0]?.startsWith("CLOUDINARY_")
          ? "configuration-required"
          : "invalid"
    };
  }

  return signature;
}
