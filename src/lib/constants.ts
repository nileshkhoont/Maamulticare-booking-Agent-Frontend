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
};

export const CALL_STATUS_LABELS: Record<string, string> = {
  answered: "Answered",
  busy: "Busy",
};

export const CALL_OUTCOME_LABELS: Record<string, string> = {
  appointment_booked: "Appointment Booked",
  appointment_rescheduled: "Appointment Rescheduled",
  appointment_confirmed: "Appointment Confirmed",
  confirmation_declined: "Confirmation Declined",
  callback_requested: "Callback Requested",
  no_action_taken: "No Action Taken",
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
};

export const CALL_SCHEDULE_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  missed: "Missed",
  cancelled: "Cancelled",
};

export const CALL_PURPOSE_LABELS: Record<string, string> = {
  admin_scheduled: "Admin Scheduled",
  person_requested_callback: "Person-Requested Callback",
  appointment_reminder_day_before: "Reminder (Night Before)",
  appointment_reminder_morning: "Reminder (Morning Of)",
};
