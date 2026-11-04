import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminEnquiries,
  parseAdminEnquiryFilters,
  type AdminEnquiryListItem
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

function csvEscape(value: string | null | undefined) {
  const text = value ?? "";
  return `"${text.replaceAll('"', '""')}"`;
}

function toCsv(enquiries: AdminEnquiryListItem[]) {
  const headers = [
    "Enquiry Number",
    "Full Name",
    "Business Name",
    "Phone",
    "Email",
    "City",
    "Service",
    "Status",
    "Budget",
    "Preferred Contact",
    "Expected Start",
    "Source Page",
    "UTM Source",
    "UTM Medium",
    "UTM Campaign",
    "Assigned To",
    "Submitted",
    "Updated",
    "Project Description"
  ];
  const rows = enquiries.map((enquiry) =>
    [
      enquiry.enquiry_number,
      enquiry.full_name,
      enquiry.business_name,
      enquiry.phone,
      enquiry.email,
      enquiry.city,
      enquiry.serviceLabel,
      enquiry.status,
      enquiry.budget_range,
      enquiry.preferred_contact_method,
      enquiry.expected_start_date,
      enquiry.source_page,
      enquiry.utm_source,
      enquiry.utm_medium,
      enquiry.utm_campaign,
      enquiry.assigned_to,
      enquiry.created_at,
      enquiry.updated_at,
      enquiry.project_description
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

  const filters = parseAdminEnquiryFilters(params);
  const result = await getAdminEnquiries({
    ...filters,
    selected: undefined
  });

  if (result.status === "unauthenticated") {
    return NextResponse.redirect(new URL(ADMIN_LOGIN_PATH, request.url));
  }

  if (result.status === "unauthorized") {
    return NextResponse.json(
      { message: "This admin role cannot export enquiries." },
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
      { message: result.message ?? "Enquiry export failed." },
      { status: 500 }
    );
  }

  return new NextResponse(toCsv(result.enquiries), {
    headers: {
      "Content-Disposition": 'attachment; filename="exacta-enquiries.csv"',
      "Content-Type": "text/csv; charset=utf-8"
    }
  });
}
