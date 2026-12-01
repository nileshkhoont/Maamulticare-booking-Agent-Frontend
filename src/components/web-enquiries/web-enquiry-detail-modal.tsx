"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ErrorBanner } from "@/components/common/error-banner";
import { WebEnquiryCallStatus } from "@/components/web-enquiries/web-enquiry-call-status";
import { WebEnquiryFiles } from "@/components/web-enquiries/web-enquiry-files";
import { useWebEnquiry } from "@/features/web-enquiries/hooks";
import type { WebEnquiry } from "@/features/web-enquiries/types";
import {
  WEB_ENQUIRY_FORM_LABELS,
  WEB_ENQUIRY_RED_FLAG_LABELS,
  WEB_ENQUIRY_VALUE_LABELS,
} from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";

// Every optional answer the website can send, in the order the forms ask for them. Only the ones
// the patient actually filled in are shown.
const DETAIL_FIELDS: { key: keyof WebEnquiry; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "location", label: "City and country" },
  { key: "country", label: "Country" },
  { key: "centre", label: "Preferred centre" },
  { key: "topic", label: "What can we help with?" },
  { key: "patient_type", label: "Based" },
  { key: "consult_type", label: "Consultation type" },
  { key: "preferred_date1", label: "Preferred date" },
  { key: "preferred_date2", label: "Alternative date" },
  { key: "time_window", label: "Preferred time of day" },
  { key: "timezone", label: "Time zone" },
  { key: "contact_time", label: "Best time to contact" },
  { key: "age", label: "Age" },
  { key: "problem", label: "Main problem" },
  { key: "duration", label: "Duration" },
  { key: "pain_location", label: "Pain location" },
  { key: "neuro", label: "Radiation / numbness / weakness" },
  { key: "function_limit", label: "Effect on walking / daily activity" },
  { key: "previous_treatment", label: "Previous treatment" },
  { key: "previous_surgery", label: "Previous surgery" },
  { key: "previous_surgery_details", label: "Surgery details" },
  { key: "medical_conditions", label: "Medical conditions" },
  { key: "reports_available", label: "Reports available" },
  { key: "report_reference", label: "Enquiry or booking reference" },
  { key: "message", label: "Message" },
  { key: "notes", label: "Notes for the doctor" },
];

const CONSENT_LABELS: Record<string, string> = {
  consent: "Agreed to be contacted and to data processing",
  consent_data: "Agreed to data processing",
  consent_emergency: "Understands this is not an emergency service",
  consent_tele: "Consented to teleconsultation",
};

function displayValue(enquiry: WebEnquiry, key: keyof WebEnquiry): string | null {
  const raw = enquiry[key];
  if (raw === null || raw === undefined || raw === "") return null;
  if (key === "preferred_date1" || key === "preferred_date2") return formatDate(String(raw));
  return WEB_ENQUIRY_VALUE_LABELS[key]?.[String(raw)] ?? String(raw);
}

/** "View more" panel for one website enquiry — every answer the patient gave, the red flags they
 * ticked (highlighted), their consents, and the automatic AI call's state. */
export function WebEnquiryDetailModal({
  enquiryId,
  open,
  onClose,
}: {
  enquiryId: string | null;
  open: boolean;
  onClose: () => void;
}) {
  const { data: enquiry, isLoading, isError } = useWebEnquiry(open && enquiryId ? enquiryId : undefined);

  return (
    <Dialog open={open} onClose={onClose} title="Web enquiry details" className="max-w-2xl">
      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message="Failed to load web enquiry" />}

      {enquiry && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Submitted</p>
              <p className="text-base font-medium">{formatDateTime(enquiry.created_at)}</p>
            </div>
            <Badge tone="secondary">{WEB_ENQUIRY_FORM_LABELS[enquiry.form_type] ?? enquiry.form_type}</Badge>
          </div>

          {enquiry.red_flags.length > 0 && (
            <div className="flex gap-3 rounded-md border border-destructive/30 bg-destructive-bg p-3 text-sm text-destructive">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Red-flag symptoms ticked</p>
                <ul className="mt-1 list-disc pl-4">
                  {enquiry.red_flags.map((flag) => (
                    <li key={flag}>{WEB_ENQUIRY_RED_FLAG_LABELS[flag] ?? flag}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
            <dt className="text-muted-foreground">Person</dt>
            <dd>
              <Link href={`/persons/${enquiry.person_id}`} className="hover:underline">
                {enquiry.full_name} ({enquiry.phone_number})
              </Link>
              {enquiry.person_created && <p className="text-xs text-muted-foreground">New person created</p>}
            </dd>
            <dt className="text-muted-foreground">Reference</dt>
            <dd>{enquiry.reference}</dd>
            <dt className="text-muted-foreground">AI call</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <WebEnquiryCallStatus enquiry={enquiry} />
              {enquiry.call_scheduled_at && (
                <span className="text-xs text-muted-foreground">{formatDateTime(enquiry.call_scheduled_at)}</span>
              )}
            </dd>
            {enquiry.source_page && (
              <>
                <dt className="text-muted-foreground">Website page</dt>
                <dd className="break-all">{enquiry.source_page}</dd>
              </>
            )}
            {DETAIL_FIELDS.map(({ key, label }) => {
              const value = displayValue(enquiry, key);
              if (value === null) return null;
              return (
                <div key={key} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="whitespace-pre-wrap break-words">{value}</dd>
                </div>
              );
            })}
          </dl>

          {(enquiry.files_expected > 0 || enquiry.files.length > 0) && (
            <WebEnquiryFiles enquiryId={enquiry.id} files={enquiry.files} filesExpected={enquiry.files_expected} />
          )}

          <div>
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Consent</h3>
            <ul className="flex flex-col gap-1 text-sm">
              {Object.entries(enquiry.consents).map(([name, given]) => (
                <li key={name}>
                  {given ? "✓" : "✗"} {CONSENT_LABELS[name] ?? name}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-muted-foreground">Given {formatDateTime(enquiry.consent_at)}</p>
          </div>
        </div>
      )}
    </Dialog>
  );
}
