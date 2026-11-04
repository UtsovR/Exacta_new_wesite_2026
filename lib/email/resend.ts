import "server-only";

export type SendEmailInput = {
  from?: string;
  html: string;
  subject: string;
  text: string;
  to?: string;
};

export type SendEmailResult =
  | { id?: string; sent: true; skipped: false }
  | { reason: string; sent: false; skipped: true };

export async function sendResendEmail({
  apiKey,
  email
}: {
  apiKey?: string;
  email: SendEmailInput;
}): Promise<SendEmailResult> {
  if (!apiKey || !email.from || !email.to) {
    return {
      reason: "Resend API key, sender, or recipient is not configured.",
      sent: false,
      skipped: true
    };
  }

  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      from: email.from,
      html: email.html,
      subject: email.subject,
      text: email.text,
      to: email.to
    }),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    method: "POST"
  });

  if (!response.ok) {
    throw new Error("Resend email delivery failed.");
  }

  const result = (await response.json()) as { id?: string };

  return {
    id: result.id,
    sent: true,
    skipped: false
  };
}
