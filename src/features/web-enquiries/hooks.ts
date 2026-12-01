import { useQuery } from "@tanstack/react-query";
import { webEnquiriesApi } from "./api";
import type { WebEnquiryListParams } from "./types";

export function useWebEnquiries(params: WebEnquiryListParams) {
  return useQuery({ queryKey: ["web-enquiries", params], queryFn: () => webEnquiriesApi.list(params) });
}

export function useWebEnquiry(id: string | undefined) {
  return useQuery({
    queryKey: ["web-enquiries", id],
    queryFn: () => webEnquiriesApi.get(id as string),
    enabled: Boolean(id),
  });
}
