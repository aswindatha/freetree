"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

function send(type: "view" | "click", id: string) {
  try {
    const payload = JSON.stringify({ type, id });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
      return;
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never break navigation.
  }
}

/** Fires an anonymous profile-view beacon once per page load. */
export function TrackView({ profileId }: { profileId: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    send("view", profileId);
  }, [profileId]);

  return null;
}

type TrackedLinkProps = {
  href: string;
  linkId: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/** An outbound link that reports a click without delaying navigation. */
export function TrackedLink({
  href,
  linkId,
  className,
  style,
  children,
}: TrackedLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={className}
      style={style}
      onClick={() => send("click", linkId)}
    >
      {children}
    </a>
  );
}
