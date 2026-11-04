import { privateDocumentMimeTypes } from "@/lib/cloudinary/validation";

export const privateDocumentsBucket = "private-documents";
export const privateDocumentMaxBytes = 10 * 1024 * 1024;

export function isAllowedPrivateDocumentMimeType(mimeType: string) {
  return privateDocumentMimeTypes.includes(
    mimeType as (typeof privateDocumentMimeTypes)[number]
  );
}

export function validatePrivateDocumentFile({
  fileSize,
  mimeType
}: {
  fileSize: number;
  mimeType: string;
}) {
  const issues: string[] = [];

  if (!isAllowedPrivateDocumentMimeType(mimeType)) {
    issues.push("Unsupported private document file type.");
  }

  if (fileSize <= 0 || fileSize > privateDocumentMaxBytes) {
    issues.push("Private document file size exceeds the approved limit.");
  }

  return {
    issues,
    ok: issues.length === 0
  };
}
