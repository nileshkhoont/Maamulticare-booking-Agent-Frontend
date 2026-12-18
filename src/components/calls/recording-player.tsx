"use client";

import { useEffect, useState } from "react";
import { callsApi } from "@/features/calls/api";
import type { VoiceProvider } from "@/features/calls/types";

const NO_RECORDING = "No recording available for this call.";

function Message({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

function Player({ src }: { src: string }) {
  return (
    <audio controls className="w-full">
      <source src={src} />
      Your browser does not support the audio element.
    </audio>
  );
}

/** Sarvam calls: the recording is fetched from our backend with the admin's token (it is never a
 * public link) and played from memory. Old Edesy calls: their stored recording_url is played. */
export function RecordingPlayer({
  callId,
  provider,
  url,
}: {
  callId: string;
  provider?: VoiceProvider | null;
  url?: string | null;
}) {
  if (provider === "sarvam") return <SarvamRecording callId={callId} />;
  if (!url) return <Message text={NO_RECORDING} />;
  return <Player src={url} />;
}

function SarvamRecording({ callId }: { callId: string }) {
  const [state, setState] = useState<{ status: "loading" | "ready" | "missing"; src?: string }>({
    status: "loading",
  });

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setState({ status: "loading" });
    callsApi
      .recording(callId)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setState({ status: "ready", src: objectUrl });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "missing" });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [callId]);

  if (state.status === "loading") return <Message text="Loading recording…" />;
  if (state.status === "missing" || !state.src) return <Message text={NO_RECORDING} />;
  return <Player src={state.src} />;
}
