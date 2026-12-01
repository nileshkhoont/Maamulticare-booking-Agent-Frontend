"use client";

import { useState } from "react";
import { Download, Eye, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { webEnquiriesApi } from "@/features/web-enquiries/api";
import type { WebEnquiryFile } from "@/features/web-enquiries/types";
import { formatDateTime } from "@/lib/utils";

// The browser can show these itself; DICOM, ZIP and HEIC are always downloaded.
const PREVIEWABLE = new Set(["application/pdf", "image/jpeg", "image/png"]);

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** The patient's attached reports, opened through the admin's own login (files have no public
 * link — the stored access URL only works with an admin token, so it is never used as a plain link). */
export function WebEnquiryFiles({
  enquiryId,
  files,
  filesExpected,
}: {
  enquiryId: string;
  files: WebEnquiryFile[];
  filesExpected: number;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(file: WebEnquiryFile, mode: "view" | "download") {
    setError(null);
    setBusyId(file.id);
    // Opened before the request so the browser doesn't treat it as an unrequested popup.
    const tab = mode === "view" ? window.open("", "_blank") : null;
    try {
      const blob = await webEnquiriesApi.file(enquiryId, file.id);
      const url = URL.createObjectURL(blob);
      if (tab) {
        tab.location.href = url;
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = file.original_name;
        link.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      tab?.close();
      setError(`Could not open ${file.original_name}`);
    } finally {
      setBusyId(null);
    }
  }

  const missing = Math.max(0, filesExpected - files.length);

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Reports</h3>
      {files.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {filesExpected ? "The patient's files did not finish uploading." : "No files attached."}
        </p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <FileText size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate font-medium" title={file.original_name}>
                    {file.original_name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatSize(file.size_bytes)} · {formatDateTime(file.uploaded_at)}
                  </span>
                </span>
              </span>
              <span className="flex shrink-0 gap-2">
                {PREVIEWABLE.has(file.content_type) && (
                  <Button variant="outline" size="sm" disabled={busyId === file.id} onClick={() => open(file, "view")}>
                    <Eye size={14} /> View
                  </Button>
                )}
                <Button variant="outline" size="sm" disabled={busyId === file.id} onClick={() => open(file, "download")}>
                  <Download size={14} /> Download
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && missing > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          {missing} of {filesExpected} file(s) did not finish uploading.
        </p>
      )}
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
