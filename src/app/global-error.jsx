"use client";

export default function GlobalError({ error, reset }) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "Arial, sans-serif",
          background: "#f6f7fb",
          color: "#1f2937"
        }}
      >
        <main
          style={{
            maxWidth: 720,
            margin: "48px auto",
            padding: "24px",
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 8
          }}
        >
          <h1 style={{ margin: "0 0 8px", fontSize: 28 }}>Something went wrong</h1>
          <p style={{ margin: "0 0 16px", color: "#4b5563" }}>
            An unexpected error occurred. Please try again.
          </p>
          {isDev && error?.message ? (
            <pre
              style={{
                whiteSpace: "pre-wrap",
                background: "#fff5f5",
                border: "1px solid #fecaca",
                color: "#991b1b",
                padding: 12,
                borderRadius: 6,
                fontSize: 12,
                marginBottom: 16
              }}
            >
              {error.message}
              {error.digest ? `\nDigest: ${error.digest}` : ""}
            </pre>
          ) : null}
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                height: 36,
                padding: "0 16px",
                border: "none",
                borderRadius: 6,
                background: "#ff7900",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                height: 36,
                padding: "0 16px",
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid #d1d5db",
                borderRadius: 6,
                color: "#1f2937",
                textDecoration: "none",
                fontWeight: 600
              }}
            >
              Go home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
