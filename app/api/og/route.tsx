import { ImageResponse } from "next/og";

export const runtime = "edge";
export const revalidate = 3600; // Regenerate at most once per hour per unique query string.

/** Social card used when a profile has no avatar yet. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = (searchParams.get("name") || "FreeTree").slice(0, 60);
  const username = (searchParams.get("username") || "").slice(0, 30);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#0b3b2a",
          color: "#f0fdf4",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 30,
            opacity: 0.75,
            letterSpacing: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: "#34d399",
            }}
          />
          FreeTree
        </div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 700,
            marginTop: 36,
            textAlign: "center",
            lineHeight: 1.1,
          }}
        >
          {name}
        </div>
        {username ? (
          <div style={{ fontSize: 34, opacity: 0.7, marginTop: 12 }}>
            @{username}
          </div>
        ) : null}
        <div style={{ fontSize: 28, opacity: 0.55, marginTop: 64 }}>
          One link for everything you make.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        // Social platforms cache OG images aggressively; 1 hour balances freshness
        // with cost. Revalidate in ISR picks this up after profile edits.
        "Cache-Control": "public, max-age=3600, s-maxage=86400, immutable",
      },
    },
  );
}
