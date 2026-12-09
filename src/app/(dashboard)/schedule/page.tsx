"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ErrorBanner } from "@/components/common/error-banner";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { FilterButton } from "@/components/common/filter-button";
import { FilterDialog } from "@/components/common/filter-dialog";
import { ListCard } from "@/components/common/list-card";
import { QueueTable } from "@/components/schedule/queue-table";
import { useCallSchedules } from "@/features/schedule/hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { istDateInputEndOfDayToUtcIso, istDateInputToUtcIso } from "@/lib/utils";
import { CALL_SCHEDULE_STATUS_LABELS } from "@/lib/constants";
import type { CallPurpose, CallScheduleStatus } from "@/types/enums";

interface QueueFilters {
  // No status ticked = every status.
  statuses: CallScheduleStatus[];
  dateFrom: string;
  dateTo: string;
}

const EMPTY_FILTERS: QueueFilters = { statuses: [], dateFrom: "", dateTo: "" };

// Calls that need the admin's attention — the page's default view.
const DEFAULT_STATUSES: CallScheduleStatus[] = ["missed", "no_response"];

// The ticked statuses count as ONE active filter, as does the date range however many of its ends
// are set.
function countActiveFilters(filters: QueueFilters, callPurpose: CallPurpose | "") {
  return (
    (filters.statuses.length > 0 ? 1 : 0) + (filters.dateFrom || filters.dateTo ? 1 : 0) + (callPurpose ? 1 : 0)
  );
}

function parseStatuses(raw: string | null): CallScheduleStatus[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is CallScheduleStatus => s in CALL_SCHEDULE_STATUS_LABELS);
}

export default function SchedulePage() {
  return (
    <Suspense fallback={<LoadingSpinner className="flex-1" />}>
      <SchedulePageInner />
    </Suspense>
  );
}

function SchedulePageInner() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  // Opens on the Missed + No Response queue, all dates — these are historical, so no default date
  // range. Arriving from an Overview stat tile (`?status=` and/or `?call_purpose=`) overrides that
  // default instead, so the admin sees every row behind the count they just clicked.
  const queryStatuses = parseStatuses(searchParams.get("status"));
  const queryCallPurpose = searchParams.get("call_purpose") as CallPurpose | null;
  const [filters, setFilters] = useState<QueueFilters>(() =>
    queryStatuses.length > 0 || queryCallPurpose
      ? { ...EMPTY_FILTERS, statuses: queryStatuses }
      : { ...EMPTY_FILTERS, statuses: DEFAULT_STATUSES }
  );
  const [callPurpose, setCallPurpose] = useState<CallPurpose | "">(queryCallPurpose ?? "");
  const [draft, setDraft] = useState<QueueFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const { data, isLoading, isError } = useCallSchedules({
    statuses: filters.statuses,
    call_purpose: callPurpose || undefined,
    q: debouncedSearch || undefined,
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
    // Not an editable dialog field — "Clear all" (which empties draft down to EMPTY_FILTERS)
    // should still drop it, since it's a filter as far as the admin can tell.
    if (draft.statuses.length === 0 && !draft.dateFrom && !draft.dateTo) {
      setCallPurpose("");
    }
    setPage(1);
    setFilterOpen(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-4 flex shrink-0 justify-end">
        <Link href="/schedule/new" className={buttonClasses("default", "md", "justify-center")}>
          <Plus size={16} /> Schedule a call
        </Link>
      </div>

      <ListCard
        toolbarClassName="justify-between"
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by person name or phone number"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <FilterButton activeCount={countActiveFilters(filters, callPurpose)} onClick={openFilters} />
          </>
        }
      >
        {isLoading && <LoadingSpinner className="flex-1" />}
        {isError && (
          <div className="p-4">
            <ErrorBanner message="Failed to load the call queue" />
          </div>
        )}
        {data && data.items.length === 0 && (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState title="Nothing in the queue for these filters" />
          </div>
        )}

        {data && data.items.length > 0 && (
          <>
          <div className="min-h-0 flex-1">
            <QueueTable items={data.items} fillHeight bare />
          </div>
          <Pagination page={page} pageSize={20} total={data.total} onPageChange={setPage} />
          </>
        )}
      </ListCard>

      <FilterDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={applyFilters}
        onClear={() => setDraft(EMPTY_FILTERS)}
        title="Filter queue"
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
        <fieldset className="flex flex-col gap-1.5 sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium leading-none">Status</legend>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            {(Object.entries(CALL_SCHEDULE_STATUS_LABELS) as [CallScheduleStatus, string][]).map(([value, label]) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded border-border accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  checked={draft.statuses.includes(value)}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      statuses: e.target.checked
                        ? [...d.statuses, value]
                        : d.statuses.filter((s) => s !== value),
                    }))
                  }
                />
                {label}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Leave all unticked to show every status.</p>
        </fieldset>
      </FilterDialog>
    </div>
  );
}
