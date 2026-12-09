import { Badge } from "@/components/ui/badge";
import { CALL_STATUS_LABELS } from "@/lib/constants";
import type { CallStatus } from "@/types/enums";

const TONE: Record<CallStatus, "success" | "warning" | "destructive" | "muted"> = {
  answered: "success",
  busy: "warning",
  no_answer: "destructive",
  line_busy: "warning",
  failed: "destructive",
};

// A status the UI doesn't know yet (e.g. a legacy "missed" record) still renders as a plain badge,
// not a blank/broken one.
export function CallStatusBadge({ status }: { status: CallStatus }) {
  return <Badge tone={TONE[status] ?? "muted"}>{CALL_STATUS_LABELS[status] ?? status}</Badge>;
}
