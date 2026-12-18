import type { VoiceProvider } from "@/features/calls/types";
import type { CallPurpose, CallScheduleStatus, RequestedBy } from "@/types/enums";

export interface CallSchedule {
  id: string;
  person_id: string;
  person_full_name?: string | null;
  person_phone_number?: string | null;
  appointment_id?: string | null;
  scheduled_at: string;
  call_purpose: CallPurpose;
  requested_by: RequestedBy;
  source_call_id?: string | null;
  admin_instructions?: string | null;
  notes?: string | null;
  status: CallScheduleStatus;
  /** 1 = first call; 2 and 3 = automatic retries after the earlier attempt didn't connect. */
  attempt_number?: number;
  created_by?: string | null;
  provider?: VoiceProvider | null;
  provider_call_id?: string | null;
  provider_conversation_id?: string | null;
  created_at: string;
}

export interface CallScheduleCreatePayload {
  person_id: string;
  appointment_id?: string;
  scheduled_at: string;
  admin_instructions?: string;
  notes?: string;
}
