"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ErrorBanner } from "@/components/common/error-banner";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { FilterButton } from "@/components/common/filter-button";
import { FilterDialog } from "@/components/common/filter-dialog";
import { ListCard } from "@/components/common/list-card";
import { CallDetailModal } from "@/components/calls/call-detail-modal";
import { CallDirectionLabel } from "@/components/common/call-direction-label";
import { useAppointments } from "@/features/appointments/hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUS_TONE, BOOKING_SOURCE_LABELS } from "@/lib/constants";
import { formatDateTime, istDateInputEndOfDayToUtcIso, istDateInputToUtcIso, todayIstDateInput } from "@/lib/utils";
import type { AppointmentStatus } from "@/types/enums";
import type { Appointment } from "@/features/appointments/types";

interface AppointmentFilters {
  status: AppointmentStatus | "";
  dateFrom: string;
  dateTo: string;
}

const EMPTY_FILTERS: AppointmentFilters = { status: "", dateFrom: "", dateTo: "" };

// The date range counts as ONE active filter however many of its ends are set.
function countActiveFilters(filters: AppointmentFilters) {
  return (filters.status ? 1 : 0) + (filters.dateFrom || filters.dateTo ? 1 : 0);
}

export default function AppointmentsPage() {
  return (
    <Suspense fallback={<LoadingSpinner className="flex-1" />}>
      <AppointmentsPageInner />
    </Suspense>
  );
}

function AppointmentsPageInner() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  // Opens on everything from today (IST) onward — no "to" ceiling — so the admin lands on
  // today's agenda plus the full upcoming schedule, rather than only today's exact date. The
  // date filter can still be narrowed (e.g. a specific "to" date) or cleared entirely via the
  // Filter dialog. Exception: arriving with a `?status=` from an Overview stat tile means the
  // admin wants to see every matching row behind that (all-time) count, so no date default.
  const [filters, setFilters] = useState<AppointmentFilters>(() => {
    const statusParam = searchParams.get("status") as AppointmentStatus | null;
    if (statusParam) {
      return { ...EMPTY_FILTERS, status: statusParam };
    }
    const today = todayIstDateInput();
    return { ...EMPTY_FILTERS, dateFrom: today };
  });
  const [draft, setDraft] = useState<AppointmentFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [viewCallId, setViewCallId] = useState<string | null | undefined>(undefined);
  // The exact row object the "View more" button was clicked on — passed straight into the modal
  // so its header shows the same appointment date & time already on screen, rather than a
  // separate fetch that could theoretically race/differ.
  const [viewAppointment, setViewAppointment] = useState<Appointment | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { data, isLoading, isError } = useAppointments({
    status: filters.status || undefined,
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
            <ErrorBanner message="Failed to load appointments" />
          </div>
        )}
        {data && data.items.length === 0 && (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState title="No appointments found for these filters" />
          </div>
        )}

        {data && data.items.length > 0 && (
          <>
          <div className="min-h-0 flex-1">
          <Table fillHeight bare>
            <TableHeader>
              <TableRow>
                <TableHead>Appointment Date &amp; time</TableHead>
                <TableHead>Person</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>
                    <Link href={`/appointments/${appointment.id}`} className="font-medium hover:underline">
                      {formatDateTime(appointment.appointment_datetime)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {appointment.person_full_name ? (
                      <Link href={`/persons/${appointment.person_id}`} className="hover:underline">
                        {appointment.person_full_name}
                      </Link>
                    ) : (
                      "None"
                    )}
                    {appointment.person_phone_number && (
                      <p className="text-xs text-muted-foreground">{appointment.person_phone_number}</p>
                    )}
                  </TableCell>
                  <TableCell>{appointment.person_city ?? "—"}</TableCell>
                  <TableCell>
                    <Badge tone={APPOINTMENT_STATUS_TONE[appointment.status]}>
                      {APPOINTMENT_STATUS_LABELS[appointment.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <CallDirectionLabel
                      incoming={appointment.booking_source === "inbound_call"}
                      web={appointment.booking_source === "web_enquiry_call"}
                      label={BOOKING_SOURCE_LABELS[appointment.booking_source] ?? appointment.booking_source}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setViewCallId(appointment.created_by_call_id ?? null);
                        setViewAppointment(appointment);
                      }}
                    >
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

      <CallDetailModal
        callId={viewCallId}
        open={viewCallId !== undefined}
        onClose={() => {
          setViewCallId(undefined);
          setViewAppointment(null);
        }}
        appointment={viewAppointment ?? undefined}
      />

      <FilterDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={applyFilters}
        onClear={() => setDraft(EMPTY_FILTERS)}
        title="Filter appointments"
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
          <Label>Status</Label>
          <Select
            value={draft.status}
            onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as AppointmentStatus | "" }))}
          >
            <option value="">All statuses</option>
            {Object.entries(APPOINTMENT_STATUS_LABELS).map(([value, label]) => (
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
