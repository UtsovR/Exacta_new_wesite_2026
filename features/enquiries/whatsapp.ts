import {
  budgetRangeOptions,
  communicationMethodOptions,
  getServiceLabel,
  type EnquiryFormData
} from "./schema";

const notProvided = "Not provided";

export function createEnquiryWhatsAppUrl(data: EnquiryFormData) {
  const budget = budgetRangeOptions.find(({ value }) => value === data.budgetRange);
  const method = communicationMethodOptions.find(
    ({ value }) => value === data.preferredCommunicationMethod
  );

  const message = [
    "🔔 *NEW BUSINESS ENQUIRY*",
    "*Exacta Web Solution*",
    "━━━━━━━━━━━━━━━━",
    `*Full Name:* ${data.fullName}`,
    `*Business Name:* ${data.businessName ?? notProvided}`,
    `*Phone Number:* ${data.phone}`,
    `*Email Address:* ${data.email}`,
    `*City:* ${data.city ?? notProvided}`,
    `*Required Service:* ${getServiceLabel(data.serviceSlug)}`,
    `*Estimated Budget:* ${budget?.label ?? notProvided}`,
    `*Preferred Communication:* ${method?.label ?? notProvided}`,
    `*Expected Start Date:* ${data.expectedStartDate ?? notProvided}`,
    `*Project Description:*\n${data.projectDescription}`,
    "━━━━━━━━━━━━━━━━",
    "*Source:* Exacta Web Solution Website",
    "I am interested in your services. Please contact me regarding my requirements."
  ].join("\n\n");

  return `https://wa.me/917595045107?text=${encodeURIComponent(message)}`;
}
