export type AdminRole = "super_admin" | "admin" | "viewer";

export type AppointmentStatus = "booked" | "rescheduled" | "confirmed" | "cancelled" | "completed" | "no_show";
export type BookingSource = "inbound_call" | "admin_scheduled_call";

export type CallType = "inbound" | "outbound_admin_scheduled" | "outbound_reminder";
export type Direction = "inbound" | "outbound";
export type CallStatus = "answered" | "busy";
export type CallOutcome =
  | "appointment_booked"
  | "appointment_rescheduled"
  | "appointment_confirmed"
  | "confirmation_declined"
  | "callback_requested"
  | "no_action_taken";

export type CallPurpose =
  | "admin_scheduled"
  | "person_requested_callback"
  | "appointment_reminder_day_before"
  | "appointment_reminder_morning";
export type RequestedBy = "admin" | "system" | "person";
export type CallScheduleStatus = "pending" | "in_progress" | "completed" | "missed" | "cancelled";
