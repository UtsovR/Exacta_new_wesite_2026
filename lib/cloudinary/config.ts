import { getServerEnv } from "@/lib/env";

export type CloudinaryConfig =
  | {
      apiKey: string;
      apiSecret: string;
      cloudName: string;
      isConfigured: true;
      missing: [];
    }
  | {
      apiKey?: string;
      apiSecret?: string;
      cloudName?: string;
      isConfigured: false;
      missing: string[];
    };

export const CLOUDINARY_PUBLIC_UPLOAD_PURPOSES = [
  "portfolio",
  "team",
  "site-content",
  "feedback"
] as const;

export type CloudinaryUploadPurpose =
  (typeof CLOUDINARY_PUBLIC_UPLOAD_PURPOSES)[number];

const purposeFolders: Record<CloudinaryUploadPurpose, string> = {
  feedback: "exacta/feedback",
  portfolio: "exacta/portfolio",
  "site-content": "exacta/site-content",
  team: "exacta/team"
};

export function getCloudinaryConfig(
  source: NodeJS.ProcessEnv = process.env
): CloudinaryConfig {
  const env = getServerEnv(source);
  const apiKey = env.CLOUDINARY_API_KEY;
  const apiSecret = env.CLOUDINARY_API_SECRET;
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const missing: string[] = [];

  if (!cloudName) {
    missing.push("CLOUDINARY_CLOUD_NAME");
  }

  if (!apiKey) {
    missing.push("CLOUDINARY_API_KEY");
  }

  if (!apiSecret) {
    missing.push("CLOUDINARY_API_SECRET");
  }

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      apiKey,
      apiSecret,
      cloudName,
      isConfigured: false,
      missing
    };
  }

  return {
    apiKey,
    apiSecret,
    cloudName,
    isConfigured: true,
    missing: []
  };
}

export function getCloudinaryCloudName(
  source: NodeJS.ProcessEnv = process.env
) {
  return getServerEnv(source).CLOUDINARY_CLOUD_NAME;
}

export function getCloudinaryUploadFolder(purpose: CloudinaryUploadPurpose) {
  return purposeFolders[purpose];
}

export function isCloudinaryUploadPurpose(
  value: string | null | undefined
): value is CloudinaryUploadPurpose {
  return CLOUDINARY_PUBLIC_UPLOAD_PURPOSES.includes(
    value as CloudinaryUploadPurpose
  );
}

export function getCloudinaryMissingMessage(config: CloudinaryConfig) {
  if (config.isConfigured) {
    return null;
  }

  return `Cloudinary upload signing is ready, but ${config.missing.join(
    ", "
  )} must be configured before live uploads can run.`;
}
