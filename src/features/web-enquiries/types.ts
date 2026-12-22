import type { CallScheduleStatus, WebEnquiryCallDecision, WebEnquiryFormType } from "@/types/enums";

/** A report file the patient attached. Readable only through the admin-only API (never by URL alone). */
export interface WebEnquiryFile {
  id: string;
  original_name: string;
  content_type: string;
  size_bytes: number;
  access_url: string;
  uploaded_at: string;
}

/** One form submitted on the public website. Only full_name and phone_number are always present. */
export interface WebEnquiry {
  id: string;
  reference: string;
  form_type: WebEnquiryFormType;
  source_page?: string | null;
  full_name: string;
  phone_number: string;
  email?: string | null;
  location?: string | null;
  centre?: string | null;
  topic?: string | null;
  message?: string | null;
  country?: string | null;
  contact_time?: string | null;
  patient_type?: string | null;
  consult_type?: string | null;
  timezone?: string | null;
  preferred_date1?: string | null;
  preferred_date2?: string | null;
  time_window?: string | null;
  age?: number | null;
  problem?: string | null;
  duration?: string | null;
  pain_location?: string | null;
  neuro?: string | null;
  function_limit?: string | null;
  previous_treatment?: string | null;
  previous_surgery?: string | null;
  previous_surgery_details?: string | null;
  medical_conditions?: string | null;
  reports_available?: string | null;
  red_flags: string[];
  report_reference?: string | null;
  notes?: string | null;
  files_expected: number;
  files: WebEnquiryFile[];
  consents: Record<string, boolean>;
  consent_at: string;
  person_id: string;
  person_created: boolean;
  person_city?: string | null;
  call_decision: WebEnquiryCallDecision;
  call_schedule_id?: string | null;
  call_status?: CallScheduleStatus | null;
  call_scheduled_at?: string | null;
  created_at: string;
}

// A type alias (not an interface) so it's assignable to apiClient.get's query-params record.
export type WebEnquiryListParams = {
  q?: string;
  form_type?: WebEnquiryFormType;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
};
