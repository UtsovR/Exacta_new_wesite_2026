import { createHash } from "node:crypto";
import type { FeedbackFormData } from "./schema";

const duplicateWindowMs = 2 * 60 * 1000;
const recentSubmissions = new Map<string, number>();

export function createFeedbackDuplicateKey(data: FeedbackFormData) {
  return createHash("sha256")
    .update(data.email?.toLowerCase() ?? "")
    .update("|")
    .update(data.phone ?? "")
    .update("|")
    .update(data.serviceSlug)
    .update("|")
    .update(String(data.rating))
    .update("|")
    .update(data.message)
    .digest("hex");
}

export function checkDuplicateFeedbackSubmission(key: string, now = Date.now()) {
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
