export type AdminRole = "super_admin" | "admin" | "viewer";

export type AppointmentStatus = "booked" | "rescheduled" | "confirmed" | "cancelled" | "completed" | "no_show";
export type BookingSource = "inbound_call" | "admin_scheduled_call" | "web_enquiry_call" | "whatsapp_chat";

export type CallType = "inbound" | "outbound_admin_scheduled" | "outbound_reminder" | "outbound_web_enquiry";
export type Direction = "inbound" | "outbound";
// busy = picked up and asked to be called later; line_busy = the phone line itself was busy.
export type CallStatus = "answered" | "busy" | "no_answer" | "line_busy" | "failed";
// The call's outcome as reported by the voice agent, mapped by the backend.
export type CallOutcome =
  | "success"
  | "not_interested"
  | "callback_requested"
  | "no_decision"
  | "no_response"
  | "no_answer"
  | "voicemail"
  | "busy"
  | "failed"
  | "call_time_limit"
  | "wrong_number"
  | "do_not_call"
  | "transferred"
  | "other";

export type CallPurpose =
  | "admin_scheduled"
  | "person_requested_callback"
  | "appointment_reminder_day_before"
  | "appointment_reminder_morning"
  | "web_enquiry";
export type RequestedBy = "admin" | "system" | "person";
export type CallScheduleStatus = "pending" | "in_progress" | "completed" | "missed" | "no_response" | "cancelled";

export type WebEnquiryFormType = "contact" | "international_enquiry" | "teleconsult_booking" | "report_upload";
export type WebEnquiryCallDecision = "scheduled" | "existing_pending_call" | "international_number";
