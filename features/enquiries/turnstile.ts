import "server-only";

export type TurnstileVerificationResult =
  | { ok: true; skipped: boolean }
  | { error: string; ok: false; skipped: boolean };

export async function verifyTurnstileToken({
  remoteIp,
  secretKey,
  token
}: {
  remoteIp?: string;
  secretKey?: string;
  token?: string;
}): Promise<TurnstileVerificationResult> {
  if (!secretKey) {
    return { ok: true, skipped: true };
  }

  if (!token) {
    return {
      error: "Please complete the security verification.",
      ok: false,
      skipped: false
    };
  }

  const body = new FormData();
  body.append("secret", secretKey);
  body.append("response", token);

  if (remoteIp) {
    body.append("remoteip", remoteIp);
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      body,
      method: "POST"
    }
  );

  if (!response.ok) {
    return {
      error: "Security verification could not be checked. Please try again.",
      ok: false,
      skipped: false
    };
  }

  const result = (await response.json()) as { success?: boolean };

  if (!result.success) {
    return {
      error: "Security verification failed. Please try again.",
      ok: false,
      skipped: false
    };
  }

  return { ok: true, skipped: false };
}
