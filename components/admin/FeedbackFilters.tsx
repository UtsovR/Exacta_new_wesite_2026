import { Search } from "lucide-react";
import { ActionLink, Button } from "@/components/ui";
import type {
  AdminFeedbackFilters,
  AdminSelectOption,
  FeedbackStatusOption
} from "@/features/admin";

const ratingOptions = ["5", "4", "3", "2", "1"];

export function FeedbackFilters({
  exportHref,
  filters,
  serviceOptions,
  statusOptions
}: {
  exportHref: string;
  filters: AdminFeedbackFilters;
  serviceOptions: AdminSelectOption[];
  statusOptions: readonly FeedbackStatusOption[];
}) {
  return (
    <section className="admin-panel admin-feedback-filters" aria-labelledby="feedback-filters-title">
      <div className="admin-panel__header">
        <h2 id="feedback-filters-title">Search and filters</h2>
        <p>Find feedback by client, contact details, approval status, rating, service or submitted date.</p>
      </div>
      <form className="admin-filter-form" data-admin-feedback-filters>
        <label>
          Search
          <input
            className="ui-field-control"
            defaultValue={filters.search ?? ""}
            name="search"
            placeholder="Client, business, phone or email"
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
          Rating
          <select className="ui-field-control ui-field-control--select" defaultValue={filters.rating ?? ""} name="rating">
            <option value="">All ratings</option>
            {ratingOptions.map((rating) => (
              <option key={rating} value={rating}>
                {rating} stars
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
          <ActionLink href="/admin/feedback" variant="ghost">
            Reset
          </ActionLink>
          <ActionLink data-admin-feedback-export href={exportHref} variant="secondary">
            Export CSV
          </ActionLink>
        </div>
      </form>
    </section>
  );
}
