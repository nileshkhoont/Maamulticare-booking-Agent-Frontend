import { Badge } from "@/components/ui/badge";
import { CALL_SCHEDULE_STATUS_LABELS, WEB_ENQUIRY_NO_CALL_LABELS } from "@/lib/constants";
import type { WebEnquiry } from "@/features/web-enquiries/types";
import type { CallScheduleStatus } from "@/types/enums";

// Same tones as the Schedule page's status column, so a call reads the same everywhere.
const STATUS_TONE: Record<CallScheduleStatus, "success" | "warning" | "destructive" | "muted"> = {
  pending: "muted",
  in_progress: "warning",
  completed: "success",
  missed: "destructive",
  no_response: "destructive",
  cancelled: "destructive",
};

/** The automatic AI call's state for one enquiry: its schedule status, or why no call was queued. */
export function WebEnquiryCallStatus({ enquiry }: { enquiry: WebEnquiry }) {
  if (enquiry.call_status) {
    return <Badge tone={STATUS_TONE[enquiry.call_status]}>{CALL_SCHEDULE_STATUS_LABELS[enquiry.call_status]}</Badge>;
  }
  return (
    <span className="text-sm text-muted-foreground">
      {WEB_ENQUIRY_NO_CALL_LABELS[enquiry.call_decision] ?? "—"}
    </span>
  );
}
