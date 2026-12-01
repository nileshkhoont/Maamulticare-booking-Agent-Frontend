export type AdminRole = "super_admin" | "admin" | "viewer";

export type AppointmentStatus = "booked" | "rescheduled" | "confirmed" | "cancelled" | "completed" | "no_show";
export type BookingSource = "inbound_call" | "admin_scheduled_call" | "web_enquiry_call";

export type CallType = "inbound" | "outbound_admin_scheduled" | "outbound_reminder" | "outbound_web_enquiry";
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
  | "appointment_reminder_morning"
  | "web_enquiry";
export type RequestedBy = "admin" | "system" | "person";
export type CallScheduleStatus = "pending" | "in_progress" | "completed" | "missed" | "cancelled";

export type WebEnquiryFormType = "contact" | "international_enquiry" | "teleconsult_booking" | "report_upload";
export type WebEnquiryCallDecision = "scheduled" | "existing_pending_call" | "international_number";
