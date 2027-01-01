import type { AppointmentStatus, BookingSource } from "@/types/enums";

export interface ChatEvent {
  action: "booked" | "rescheduled" | "cancelled";
  at: string;
  from_datetime?: string | null;
  to_datetime?: string | null;
  concern?: string | null;
}

export interface Appointment {
  id: string;
  person_id: string;
  person_full_name?: string | null;
  person_phone_number?: string | null;
  appointment_datetime: string;
  duration_minutes?: number | null;
  status: AppointmentStatus;
  booking_source: BookingSource;
  original_appointment_id?: string | null;
  notes?: string | null;
  chat_events?: ChatEvent[];
  created_by_call_id?: string | null;
  day_before_response?: "confirmed" | "wants_reschedule" | "wants_cancel" | "unsure" | null;
  day_before_responded_at?: string | null;
  morning_response?: "confirmed" | "wants_reschedule" | "wants_cancel" | "unsure" | null;
  morning_responded_at?: string | null;
  confirmed_at?: string | null;
  confirmed_by_call_id?: string | null;
  needs_followup?: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppointmentCreatePayload {
  person_id: string;
  appointment_datetime: string;
  booking_source: BookingSource;
  duration_minutes?: number;
  notes?: string;
}

export interface SlotCheckResponse {
  available: boolean;
  reason?: string | null;
}
