"use client";

import { useEffect } from "react";

/**
 * Root error boundary for the App Router.
 *
 * This component replaces the entire HTML tree when an unhandled error bubbles
 * past every nested error boundary. It must render <html> and <body> itself
 * because the normal root layout may be the thing that failed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the digest in production error monitors (Sentry, Datadog, etc.)
    console.error("[FreeTree global error]", error.digest, error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b3b2a",
          color: "#f0fdf4",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 16,
            background: "rgba(239,68,68,.15)",
            color: "#fca5a5",
            fontSize: 28,
            marginBottom: "1.5rem",
          }}
          aria-hidden="true"
        >
          !
        </span>

        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 700,
            letterSpacing: "-0.025em",
            margin: "0 0 0.5rem",
          }}
        >
          Something went very wrong
        </h1>

        <p
          style={{
            maxWidth: 420,
            fontSize: "0.875rem",
            opacity: 0.75,
            margin: "0 0 2rem",
            lineHeight: 1.6,
          }}
        >
          A critical error prevented the page from loading. Try refreshing, or
          navigate back to the home page.
        </p>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
          <button
            onClick={reset}
            style={{
              padding: "0.55rem 1.25rem",
              borderRadius: 8,
              border: "none",
              background: "#34d399",
              color: "#052e16",
              fontWeight: 600,
              fontSize: "0.875rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <a
            href="/"
            style={{
              padding: "0.55rem 1.25rem",
              borderRadius: 8,
              border: "1px solid rgba(240,253,244,.3)",
              background: "transparent",
              color: "#f0fdf4",
              fontWeight: 600,
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Go home
          </a>
        </div>

        {error.digest ? (
          <p
            style={{
              marginTop: "2rem",
              fontSize: "0.7rem",
              opacity: 0.4,
              fontFamily: "monospace",
            }}
          >
            Error ref: {error.digest}
          </p>
        ) : null}
      </body>
    </html>
  );
}
