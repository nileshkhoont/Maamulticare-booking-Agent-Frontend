import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// lib/constants throws at import time without this, so it must be set before any app import.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test/api/v1";
});

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { RecordingPlayer } from "@/components/calls/recording-player";
import { setTokens } from "@/lib/auth";

describe("RecordingPlayer", () => {
  beforeEach(() => {
    setTokens("admin-token", "refresh-token");
    // jsdom has no object URLs.
    URL.createObjectURL = vi.fn(() => "blob:recording-1");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("a Sarvam call fetches its recording from the backend with the admin's token", async () => {
    const fetchMock = vi.fn(async () => new Response(new Blob(["RIFF"], { type: "audio/wav" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(<RecordingPlayer callId="call-1" provider="sarvam" url={null} />);

    expect(screen.getByText("Loading recording…")).toBeTruthy();
    await waitFor(() => expect(container.querySelector("audio source")?.getAttribute("src")).toBe("blob:recording-1"));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://api.test/api/v1/calls/call-1/recording");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer admin-token");
  });

  it("a Sarvam call never plays a stored link, even if one is present", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(new Blob(["RIFF"]), { status: 200 })));

    const { container } = render(
      <RecordingPlayer callId="call-1" provider="sarvam" url="https://public.example/rec.mp3" />,
    );

    await waitFor(() => expect(container.querySelector("audio source")?.getAttribute("src")).toBe("blob:recording-1"));
  });

  it("a Sarvam call without a recording shows the message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ detail: "No recording available for this call" }), { status: 404 })),
    );

    render(<RecordingPlayer callId="call-2" provider="sarvam" url={null} />);

    expect(await screen.findByText("No recording available for this call.")).toBeTruthy();
  });

  it("an old Edesy call plays its stored recording_url without asking the backend", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(
      <RecordingPlayer callId="call-3" provider="edesy" url="https://recordings.example/old.mp3" />,
    );

    expect(container.querySelector("audio source")?.getAttribute("src")).toBe("https://recordings.example/old.mp3");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("an old call without a recording shows the message", () => {
    render(<RecordingPlayer callId="call-4" provider="edesy" url={null} />);
    expect(screen.getByText("No recording available for this call.")).toBeTruthy();
  });
});
