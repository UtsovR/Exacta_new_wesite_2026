import { Search } from "lucide-react";
import { ActionLink, Button } from "@/components/ui";
import type {
  AdminEnquiryFilters,
  AdminSelectOption,
  EnquiryStatusOption
} from "@/features/admin";

export function EnquiryFilters({
  exportHref,
  filters,
  serviceOptions,
  statusOptions
}: {
  exportHref: string;
  filters: AdminEnquiryFilters;
  serviceOptions: AdminSelectOption[];
  statusOptions: readonly EnquiryStatusOption[];
}) {
  return (
    <section className="admin-panel admin-enquiry-filters" aria-labelledby="enquiry-filters-title">
      <div className="admin-panel__header">
        <h2 id="enquiry-filters-title">Search and filters</h2>
        <p>Find enquiries by contact details, service, status or submitted date.</p>
      </div>
      <form className="admin-filter-form" data-admin-enquiry-filters>
        <label>
          Search
          <input
            className="ui-field-control"
            defaultValue={filters.search ?? ""}
            name="search"
            placeholder="Name, business, phone or email"
            type="search"
          />
        </label>
        <label>
          Status
          <select className="ui-field-control ui-field-control--select" defaultValue={filters.status ?? ""} name="status">
            <option value="">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Service
          <select className="ui-field-control ui-field-control--select" defaultValue={filters.service ?? ""} name="service">
            <option value="">All services</option>
            {serviceOptions.map((service) => (
              <option key={service.value} value={service.value}>
                {service.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input
            className="ui-field-control"
            defaultValue={filters.dateFrom ?? ""}
            name="dateFrom"
            type="date"
          />
        </label>
        <label>
          To
          <input
            className="ui-field-control"
            defaultValue={filters.dateTo ?? ""}
            name="dateTo"
            type="date"
          />
        </label>
        <div className="admin-filter-form__actions">
          <Button leadingIcon={<Search />} type="submit" variant="secondary">
            Apply
          </Button>
          <ActionLink href="/admin/enquiries" variant="ghost">
            Reset
          </ActionLink>
          <ActionLink data-admin-enquiry-export href={exportHref} variant="secondary">
            Export CSV
          </ActionLink>
        </div>
      </form>
    </section>
  );
}
