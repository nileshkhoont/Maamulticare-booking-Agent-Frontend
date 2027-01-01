import type { AppointmentStatus } from "@/types/enums";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
if (!apiBaseUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is not set. Add it to .env (local) or the hosting provider's environment variables (e.g. Vercel), then rebuild.",
  );
}

export const API_BASE_URL = apiBaseUrl.replace(/\/+$/, "");

export const ACCESS_TOKEN_COOKIE = "aica_access_token";
export const REFRESH_TOKEN_COOKIE = "aica_refresh_token";

export const CALL_TYPE_LABELS: Record<string, string> = {
  inbound: "Incoming call",
  outbound_admin_scheduled: "Outgoing call",
  outbound_reminder: "Reminder call",
  outbound_web_enquiry: "Web outgoing call",
};

export const CALL_STATUS_LABELS: Record<string, string> = {
  answered: "Answered",
  busy: "Busy",
  no_answer: "No Answer",
  line_busy: "Line Busy",
  failed: "Failed",
};

export const CALL_OUTCOME_LABELS: Record<string, string> = {
  success: "Success",
  not_interested: "Not Interested",
  callback_requested: "Callback Requested",
  no_decision: "No Decision",
  no_response: "No Response",
  no_answer: "No Answer",
  voicemail: "Voicemail",
  busy: "Busy",
  failed: "Failed",
  call_time_limit: "Call Time Limit",
  wrong_number: "Wrong Number",
  do_not_call: "Do Not Call",
  transferred: "Transferred",
  other: "Other",
};

export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  booked: "Booked",
  rescheduled: "Rescheduled",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show: "No Show",
};

// Shared with the Appointments table (that's where this tone scheme was defined first) and the
// Call details modal's Appointments-context view, so both render the same status the same color.
export const APPOINTMENT_STATUS_TONE: Record<AppointmentStatus, "success" | "destructive" | "muted"> = {
  booked: "success",
  // Same green as "booked" — both mean "there's a real upcoming appointment", just deliberately
  // not distinguished by color; only "cancelled"/"no_show" (red) and "completed" (muted) differ.
  rescheduled: "success",
  confirmed: "success",
  cancelled: "destructive",
  completed: "muted",
  no_show: "destructive",
};

export const BOOKING_SOURCE_LABELS: Record<string, string> = {
  inbound_call: "Incoming call",
  admin_scheduled_call: "Outgoing call",
  web_enquiry_call: "Web outgoing call",
  whatsapp_chat: "WhatsApp chat",
};

export const CALL_SCHEDULE_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  missed: "Missed",
  no_response: "No Response",
  cancelled: "Cancelled",
};

export const CALL_PURPOSE_LABELS: Record<string, string> = {
  admin_scheduled: "Admin Scheduled",
  person_requested_callback: "Person-Requested Callback",
  appointment_reminder_day_before: "Reminder (Night Before)",
  appointment_reminder_morning: "Reminder (Morning Of)",
  web_enquiry: "Website Enquiry",
};

export const WEB_ENQUIRY_FORM_LABELS: Record<string, string> = {
  contact: "Appointment request",
  international_enquiry: "International enquiry",
  teleconsult_booking: "Teleconsultation",
  report_upload: "Report upload",
};

// Shown in the Call column when no call was queued for the enquiry itself.
export const WEB_ENQUIRY_NO_CALL_LABELS: Record<string, string> = {
  international_number: "No call (international number)",
};

// Human labels for the website's coded answers, shown in the Web Enquiry details.
export const WEB_ENQUIRY_VALUE_LABELS: Record<string, Record<string, string>> = {
  centre: {
    ahmedabad: "Ahmedabad — Maa MultiCare Hospital",
    surat: "Surat — Maa Wellness Center",
    online: "Online consultation",
    "no-preference": "No preference",
  },
  patient_type: { domestic: "In India", international: "Outside India" },
  consult_type: { initial: "Initial", "follow-up": "Follow-up" },
  time_window: { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" },
  neuro: {
    none: "None",
    radiating: "Radiating pain",
    numbness: "Numbness or tingling",
    weakness: "Weakness",
    several: "Several of these",
    unsure: "Not sure",
  },
  previous_surgery: { yes: "Yes", no: "No" },
  reports_available: { yes: "Yes", no: "No" },
};

export const WEB_ENQUIRY_RED_FLAG_LABELS: Record<string, string> = {
  weakness: "New or worsening weakness in an arm or leg",
  "bladder-bowel": "Loss of bladder or bowel control",
  saddle: "Numbness in the groin or saddle area",
  fever: "Fever with back or neck pain",
  trauma: "A recent major fall, accident or injury",
};
