import type { EnquiryFormData } from "@/features/enquiries/schema";

export type EnquiryEmailData = {
  data: EnquiryFormData;
  enquiryNumber: string;
  serviceLabel: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function row(label: string, value: string | undefined) {
  return `<tr><th align="left" style="padding:8px 12px;border-bottom:1px solid #e6e4d8;color:#090f60;">${escapeHtml(
    label
  )}</th><td style="padding:8px 12px;border-bottom:1px solid #e6e4d8;">${escapeHtml(
    value || "Not provided"
  )}</td></tr>`;
}

export function renderInternalEnquiryEmail({
  data,
  enquiryNumber,
  serviceLabel
}: EnquiryEmailData) {
  const subject = `New Exacta enquiry ${enquiryNumber}`;
  const text = [
    `New enquiry: ${enquiryNumber}`,
    `Name: ${data.fullName}`,
    `Business: ${data.businessName ?? "Not provided"}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `City: ${data.city ?? "Not provided"}`,
    `Service: ${serviceLabel}`,
    `Budget: ${data.budgetRange ?? "Not provided"}`,
    `Preferred contact: ${data.preferredCommunicationMethod ?? "Not provided"}`,
    `Expected start: ${data.expectedStartDate ?? "Not provided"}`,
    `Source: ${data.sourcePage ?? "Not provided"}`,
    "",
    data.projectDescription
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;color:#151515;line-height:1.5;">
      <h1 style="color:#090f60;">New Exacta enquiry</h1>
      <p><strong>Enquiry number:</strong> ${escapeHtml(enquiryNumber)}</p>
      <table style="border-collapse:collapse;width:100%;max-width:720px;">
        ${row("Full name", data.fullName)}
        ${row("Business", data.businessName)}
        ${row("Phone", data.phone)}
        ${row("Email", data.email)}
        ${row("City", data.city)}
        ${row("Service", serviceLabel)}
        ${row("Budget", data.budgetRange)}
        ${row("Preferred contact", data.preferredCommunicationMethod)}
        ${row("Expected start", data.expectedStartDate)}
        ${row("Source", data.sourcePage)}
        ${row("UTM source", data.utmSource)}
        ${row("UTM medium", data.utmMedium)}
        ${row("UTM campaign", data.utmCampaign)}
      </table>
      <h2 style="color:#090f60;">Project description</h2>
      <p>${escapeHtml(data.projectDescription).replaceAll("\n", "<br />")}</p>
    </div>
  `;

  return { html, subject, text };
}

export function renderCustomerConfirmationEmail({
  data,
  enquiryNumber,
  serviceLabel
}: EnquiryEmailData) {
  const subject = `Exacta received your enquiry ${enquiryNumber}`;
  const text = [
    `Hi ${data.fullName},`,
    "",
    `Thanks for contacting Exacta Web Solution. We received your enquiry for ${serviceLabel}.`,
    `Your enquiry number is ${enquiryNumber}.`,
    "",
    "The team will review your request and contact you using your preferred communication method."
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;color:#151515;line-height:1.5;">
      <h1 style="color:#090f60;">Exacta received your enquiry</h1>
      <p>Hi ${escapeHtml(data.fullName)},</p>
      <p>Thanks for contacting Exacta Web Solution. We received your enquiry for <strong>${escapeHtml(
        serviceLabel
      )}</strong>.</p>
      <p><strong>Enquiry number:</strong> ${escapeHtml(enquiryNumber)}</p>
      <p>The team will review your request and contact you using your preferred communication method.</p>
    </div>
  `;

  return { html, subject, text };
}
