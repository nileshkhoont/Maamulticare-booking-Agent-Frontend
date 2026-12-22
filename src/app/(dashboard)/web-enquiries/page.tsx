"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, TriangleAlert } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ErrorBanner } from "@/components/common/error-banner";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { FilterButton } from "@/components/common/filter-button";
import { FilterDialog } from "@/components/common/filter-dialog";
import { ListCard } from "@/components/common/list-card";
import { WebEnquiryCallStatus } from "@/components/web-enquiries/web-enquiry-call-status";
import { WebEnquiryDetailModal } from "@/components/web-enquiries/web-enquiry-detail-modal";
import { useWebEnquiries } from "@/features/web-enquiries/hooks";
import type { WebEnquiry } from "@/features/web-enquiries/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { WEB_ENQUIRY_FORM_LABELS } from "@/lib/constants";
import { formatDateTime, istDateInputEndOfDayToUtcIso, istDateInputToUtcIso } from "@/lib/utils";
import type { WebEnquiryFormType } from "@/types/enums";

interface WebEnquiryFilters {
  formType: WebEnquiryFormType | "";
  dateFrom: string;
  dateTo: string;
}

const EMPTY_FILTERS: WebEnquiryFilters = { formType: "", dateFrom: "", dateTo: "" };

// The date range counts as ONE active filter however many of its ends are set.
function countActiveFilters(filters: WebEnquiryFilters) {
  return (filters.formType ? 1 : 0) + (filters.dateFrom || filters.dateTo ? 1 : 0);
}

/** What the patient wrote about, in one line: the contact form's topic, else the clinical forms'
 * main problem, else the message/notes. */
function summaryOf(enquiry: WebEnquiry): string {
  return enquiry.topic || enquiry.problem || enquiry.message || enquiry.notes || "—";
}

export default function WebEnquiriesPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<WebEnquiryFilters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<WebEnquiryFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [viewId, setViewId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { data, isLoading, isError } = useWebEnquiries({
    q: debouncedSearch || undefined,
    form_type: filters.formType || undefined,
    date_from: filters.dateFrom ? istDateInputToUtcIso(filters.dateFrom) : undefined,
    date_to: filters.dateTo ? istDateInputEndOfDayToUtcIso(filters.dateTo) : undefined,
    page,
    page_size: 20,
  });

  function openFilters() {
    setDraft(filters);
    setFilterOpen(true);
  }

  function applyFilters() {
    setFilters(draft);
    setPage(1);
    setFilterOpen(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ListCard
        toolbarClassName="justify-between"
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, or city"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <FilterButton activeCount={countActiveFilters(filters)} onClick={openFilters} />
          </>
        }
      >
        {isLoading && <LoadingSpinner className="flex-1" />}
        {isError && (
          <div className="p-4">
            <ErrorBanner message="Failed to load web enquiries" />
          </div>
        )}

        {data && data.items.length === 0 && (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              title="No web enquiries found"
              description="Forms submitted on the website will appear here."
            />
          </div>
        )}

        {data && data.items.length > 0 && (
          <>
          <div className="min-h-0 flex-1">
          <Table fillHeight bare>
            <TableHeader>
              <TableRow>
                <TableHead>Submitted</TableHead>
                <TableHead>Person</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Form</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>AI call</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((enquiry) => (
                <TableRow key={enquiry.id}>
                  <TableCell>{formatDateTime(enquiry.created_at)}</TableCell>
                  <TableCell>
                    <Link href={`/persons/${enquiry.person_id}`} className="hover:underline">
                      {enquiry.full_name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{enquiry.phone_number}</p>
                  </TableCell>
                  <TableCell>{enquiry.location || enquiry.person_city || enquiry.country || "—"}</TableCell>
                  <TableCell>
                    <Badge tone="muted">{WEB_ENQUIRY_FORM_LABELS[enquiry.form_type] ?? enquiry.form_type}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <span className="flex items-center gap-1.5">
                      {enquiry.red_flags.length > 0 && (
                        <TriangleAlert
                          size={14}
                          className="shrink-0 text-destructive"
                          aria-label="Red-flag symptoms ticked"
                        />
                      )}
                      <span className="truncate" title={summaryOf(enquiry)}>
                        {summaryOf(enquiry)}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <WebEnquiryCallStatus enquiry={enquiry} />
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => setViewId(enquiry.id)}>
                      View more
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
          <Pagination page={page} pageSize={20} total={data.total} onPageChange={setPage} />
          </>
        )}
      </ListCard>

      <WebEnquiryDetailModal enquiryId={viewId} open={viewId !== null} onClose={() => setViewId(null)} />

      <FilterDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={applyFilters}
        onClear={() => setDraft(EMPTY_FILTERS)}
        title="Filter web enquiries"
      >
        <div className="flex flex-col gap-1.5">
          <Label>From</Label>
          <Input
            type="date"
            value={draft.dateFrom}
            onChange={(e) => setDraft((d) => ({ ...d, dateFrom: e.target.value }))}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>To</Label>
          <Input
            type="date"
            value={draft.dateTo}
            onChange={(e) => setDraft((d) => ({ ...d, dateTo: e.target.value }))}
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label>Form</Label>
          <Select
            value={draft.formType}
            onChange={(e) => setDraft((d) => ({ ...d, formType: e.target.value as WebEnquiryFormType | "" }))}
          >
            <option value="">All forms</option>
            {Object.entries(WEB_ENQUIRY_FORM_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </FilterDialog>
    </div>
  );
}
