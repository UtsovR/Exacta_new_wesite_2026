import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminFeedback,
  parseAdminFeedbackFilters,
  type AdminFeedbackListItem
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

function csvEscape(value: boolean | number | string | null | undefined) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function toCsv(feedback: AdminFeedbackListItem[]) {
  const headers = [
    "Client Name",
    "Business Name",
    "Email",
    "Phone",
    "Service",
    "Rating",
    "Approval Status",
    "Consent To Publish",
    "Featured",
    "Submitted",
    "Updated",
    "Feedback"
  ];
  const rows = feedback.map((item) =>
    [
      item.client_name,
      item.business_name,
      item.email,
      item.phone,
      item.serviceLabel,
      item.rating,
      item.approval_status,
      item.consent_to_publish,
      item.is_featured,
      item.created_at,
      item.updated_at,
      item.feedback_text
    ]
      .map(csvEscape)
      .join(",")
  );

  return [headers.map(csvEscape).join(","), ...rows].join("\n");
}

export async function GET(request: NextRequest) {
  const params: Record<string, string> = {};

  request.nextUrl.searchParams.forEach((value, key) => {
    params[key] = value;
  });

  const filters = parseAdminFeedbackFilters(params);
  const result = await getAdminFeedback({
    ...filters,
    selected: undefined
  });

  if (result.status === "unauthenticated") {
    return NextResponse.redirect(new URL(ADMIN_LOGIN_PATH, request.url));
  }

  if (result.status === "unauthorized") {
    return NextResponse.json(
      { message: "This admin role cannot export feedback." },
      { status: 403 }
    );
  }

  if (result.status === "configuration-required") {
    return NextResponse.json(
      { message: result.message ?? "Supabase credentials are required." },
      { status: 503 }
    );
  }

  if (result.status === "error") {
    return NextResponse.json(
      { message: result.message ?? "Feedback export failed." },
      { status: 500 }
    );
  }

  return new NextResponse(toCsv(result.feedback), {
    headers: {
      "Content-Disposition": 'attachment; filename="exacta-feedback.csv"',
      "Content-Type": "text/csv; charset=utf-8"
    }
  });
}
