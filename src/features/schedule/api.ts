import { apiClient } from "@/lib/api-client";
import type { Page } from "@/types/common";
import type { CallPurpose, CallScheduleStatus } from "@/types/enums";
import type { CallSchedule, CallScheduleCreatePayload } from "./types";

export const scheduleApi = {
  // Several statuses are sent as one comma-separated value (status=missed,no_response); none = all.
  list: ({
    statuses,
    ...params
  }: {
    statuses?: CallScheduleStatus[];
    call_purpose?: CallPurpose;
    q?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiClient.get<Page<CallSchedule>>("/call-schedules", {
      ...params,
      status: statuses && statuses.length > 0 ? statuses.join(",") : undefined,
    }),
  get: (id: string) => apiClient.get<CallSchedule>(`/call-schedules/${id}`),
  create: (payload: CallScheduleCreatePayload) => apiClient.post<CallSchedule>("/call-schedules", payload),
  cancel: (id: string) => apiClient.post<CallSchedule>(`/call-schedules/${id}/cancel`),
};
