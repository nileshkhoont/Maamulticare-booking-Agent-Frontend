import { apiClient, apiFetchBlob } from "@/lib/api-client";
import type { Page } from "@/types/common";
import type { WebEnquiry, WebEnquiryListParams } from "./types";

export const webEnquiriesApi = {
  list: (params: WebEnquiryListParams) => apiClient.get<Page<WebEnquiry>>("/web-enquiries", params),
  get: (id: string) => apiClient.get<WebEnquiry>(`/web-enquiries/${id}`),
  file: (enquiryId: string, fileId: string) => apiFetchBlob(`/web-enquiries/${enquiryId}/files/${fileId}`),
};
