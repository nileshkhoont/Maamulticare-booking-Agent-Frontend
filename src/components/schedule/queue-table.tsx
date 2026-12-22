"use client";

import Link from "next/link";
import { Globe, RotateCcw } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { useCancelCallSchedule } from "@/features/schedule/hooks";
import { ApiError } from "@/lib/api-client";
import { CALL_PURPOSE_LABELS, CALL_SCHEDULE_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { CallSchedule } from "@/features/schedule/types";
import type { CallScheduleStatus } from "@/types/enums";

const STATUS_TONE: Record<CallScheduleStatus, "success" | "warning" | "destructive" | "muted"> = {
  pending: "muted",
  in_progress: "warning",
  completed: "success",
  missed: "destructive",
  no_response: "destructive",
  cancelled: "destructive",
};

// Mirrors the backend's scheduled_call_retry_max_attempts (3 calls = first call + 2 retries) for
// admin-scheduled, callback and website-enquiry calls. Reminder calls retry differently, so no
// retry note is shown for them.
const MAX_AUTO_RETRIES = 2;
const AUTO_RETRY_PURPOSES = new Set(["admin_scheduled", "person_requested_callback", "web_enquiry"]);

function retryNote(schedule: CallSchedule): string | null {
  const attempt = schedule.attempt_number ?? 1;
  if (attempt < 2 || !AUTO_RETRY_PURPOSES.has(schedule.call_purpose)) return null;
  if (schedule.status !== "pending" && schedule.status !== "in_progress") return null;
  return `Retry ${attempt - 1} of ${MAX_AUTO_RETRIES}`;
}

export function QueueTable({
  items,
  fillHeight,
  bare,
}: {
  items: CallSchedule[];
  fillHeight?: boolean;
  bare?: boolean;
}) {
  const cancelSchedule = useCancelCallSchedule();

  return (
    <Table fillHeight={fillHeight} bare={bare}>
      <TableHeader>
        <TableRow>
          <TableHead>Scheduled for</TableHead>
          <TableHead>Person</TableHead>
          <TableHead>City</TableHead>
          <TableHead>Purpose</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Notes</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((schedule) => (
          <TableRow key={schedule.id}>
            <TableCell>{formatDateTime(schedule.scheduled_at)}</TableCell>
            <TableCell>
              {schedule.person_full_name ? (
                <Link href={`/persons/${schedule.person_id}`} className="hover:underline">
                  {schedule.person_full_name}
                </Link>
              ) : (
                "None"
              )}
              {schedule.person_phone_number && (
                <p className="text-xs text-muted-foreground">{schedule.person_phone_number}</p>
              )}
            </TableCell>
            <TableCell>{schedule.person_city ?? "—"}</TableCell>
            <TableCell>
              <Badge tone="muted" className={schedule.call_purpose === "web_enquiry" ? "gap-1" : undefined}>
                {schedule.call_purpose === "web_enquiry" && <Globe size={12} aria-hidden="true" />}
                {CALL_PURPOSE_LABELS[schedule.call_purpose]}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge tone={STATUS_TONE[schedule.status]}>{CALL_SCHEDULE_STATUS_LABELS[schedule.status]}</Badge>
              {retryNote(schedule) && <p className="mt-1 text-xs text-muted-foreground">{retryNote(schedule)}</p>}
            </TableCell>
            <TableCell className="max-w-xs truncate" title={schedule.notes ?? undefined}>
              {schedule.notes ?? "—"}
            </TableCell>
            <TableCell>
              {schedule.status === "pending" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => cancelSchedule.mutate(schedule.id)}
                  disabled={cancelSchedule.isPending}
                >
                  Cancel
                </Button>
              )}
              {(schedule.status === "missed" || schedule.status === "no_response") && (
                <Link
                  href={`/schedule/new?person_id=${schedule.person_id}`}
                  className={buttonClasses("outline", "sm")}
                >
                  <RotateCcw size={14} /> Re-schedule
                </Link>
              )}
              {cancelSchedule.isError && cancelSchedule.variables === schedule.id && (
                <p className="mt-1 text-xs text-destructive">
                  {cancelSchedule.error instanceof ApiError ? cancelSchedule.error.message : "Failed to cancel this call"}
                </p>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
