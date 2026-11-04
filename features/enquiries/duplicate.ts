import { createHash } from "node:crypto";
import type { EnquiryFormData } from "./schema";

const duplicateWindowMs = 2 * 60 * 1000;
const recentSubmissions = new Map<string, number>();

export function createDuplicateKey(data: EnquiryFormData) {
  return createHash("sha256")
    .update(data.email.toLowerCase())
    .update("|")
    .update(data.phone)
    .update("|")
    .update(data.serviceSlug)
    .update("|")
    .update(data.projectDescription)
    .digest("hex");
}

export function checkDuplicateSubmission(key: string, now = Date.now()) {
  for (const [storedKey, expiresAt] of recentSubmissions.entries()) {
    if (expiresAt <= now) {
      recentSubmissions.delete(storedKey);
    }
  }

  if (recentSubmissions.has(key)) {
    return true;
  }

  recentSubmissions.set(key, now + duplicateWindowMs);
  return false;
}
