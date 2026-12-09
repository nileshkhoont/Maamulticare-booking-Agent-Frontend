import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { scheduleApi } from "./api";
import type { CallPurpose, CallScheduleStatus } from "@/types/enums";
import type { CallScheduleCreatePayload } from "./types";

export function useCallSchedules(params: {
  statuses?: CallScheduleStatus[];
  call_purpose?: CallPurpose;
  q?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({ queryKey: ["call-schedules", params], queryFn: () => scheduleApi.list(params) });
}

export function useCreateCallSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CallScheduleCreatePayload) => scheduleApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["call-schedules"] }),
  });
}

export function useCancelCallSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => scheduleApi.cancel(id),
    // Refresh on failure too: a refused cancel (409 — the call already started or finished) means
    // the row on screen was out of date, so the list is re-fetched to show its real status.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["call-schedules"] }),
  });
}
