import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test/api/v1";
});

const mockUseCalls = vi.fn();
const mockUseCall = vi.fn();
const mockUsePerson = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/features/calls/hooks", () => ({
  useCalls: (...args: unknown[]) => mockUseCalls(...args),
  useCall: (...args: unknown[]) => mockUseCall(...args),
}));

vi.mock("@/features/persons/hooks", () => ({
  usePerson: (...args: unknown[]) => mockUsePerson(...args),
}));

import { cleanup, render, screen } from "@testing-library/react";
import CallsPage from "@/app/(dashboard)/calls/page";
import { CallDetailModal } from "@/components/calls/call-detail-modal";

describe("Calls page Red Flag and Location columns", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders columns in exact confirmed order with blank Red Flag header, flag only on emergency rows, and Location tooltip", () => {
    mockUseCall.mockReturnValue({ data: undefined, isLoading: false, isError: false });
    mockUsePerson.mockReturnValue({ data: undefined });
    mockUseCalls.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        total: 2,
        items: [
          {
            id: "c1",
            person_id: "p1",
            person_full_name: "Asha Patel",
            person_phone_number: "+919510211311",
            person_current_location: "Satyam Plaza, Raspan D-Mart Road, Nikol, Ahmedabad",
            call_type: "inbound",
            direction: "inbound",
            call_status: "answered",
            duration_seconds: 42,
            is_emergency: true,
            created_at: "2026-12-30T10:00:00Z",
          },
          {
            id: "c2",
            person_id: "p2",
            person_full_name: "Ravi Shah",
            person_phone_number: "+919510211312",
            person_current_location: null,
            call_type: "inbound",
            direction: "inbound",
            call_status: "answered",
            duration_seconds: 15,
            is_emergency: false,
            created_at: "2026-12-30T09:00:00Z",
          },
        ],
      },
    });

    render(<CallsPage />);

    const headers = screen.getAllByRole("columnheader").map((th) => th.textContent?.trim() ?? "");
    expect(headers).toEqual(["Date & time", "Person", "", "Type", "Status", "Duration", "Location", ""]);

    expect(screen.getAllByTitle("Red flag")).toHaveLength(1);
    expect(screen.getByTitle("Satyam Plaza, Raspan D-Mart Road, Nikol, Ahmedabad")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("shows Red flag badge inside CallDetailModal only for emergency calls", () => {
    mockUsePerson.mockReturnValue({ data: { id: "p1", full_name: "Asha", phone_number: "+919510211311", current_location: "Ahmedabad" } });
    mockUseCall.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        id: "c1",
        person_id: "p1",
        call_type: "inbound",
        direction: "inbound",
        call_status: "answered",
        duration_seconds: 30,
        is_emergency: true,
        provider: "sarvam",
        created_at: "2026-12-30T10:00:00Z",
      },
    });

    const { rerender } = render(<CallDetailModal callId="c1" open onClose={() => {}} />);
    expect(screen.getByText("Red flag")).toBeTruthy();
    expect(screen.getByText("Ahmedabad")).toBeTruthy();

    mockUseCall.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        id: "c2",
        person_id: "p1",
        call_type: "inbound",
        direction: "inbound",
        call_status: "answered",
        duration_seconds: 30,
        is_emergency: false,
        provider: "sarvam",
        created_at: "2026-12-30T09:00:00Z",
      },
    });
    rerender(<CallDetailModal callId="c2" open onClose={() => {}} />);
    expect(screen.queryByText("Red flag")).toBeNull();
  });
});
