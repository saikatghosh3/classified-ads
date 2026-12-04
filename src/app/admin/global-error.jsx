"use client";

export default function AdminGlobalError({ error, reset }) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "Arial, sans-serif",
          background: "#0f172a",
          color: "#e2e8f0"
        }}
      >
        <main style={{ maxWidth: 760, margin: "48px auto", padding: 24 }}>
          <div
            style={{
              background: "#111827",
              border: "1px solid #334155",
              borderRadius: 10,
              padding: 24
            }}
          >
            <h1 style={{ margin: "0 0 8px", fontSize: 28 }}>Admin panel error</h1>
            <p style={{ margin: "0 0 16px", color: "#94a3b8" }}>
              The admin panel hit an unexpected error.
            </p>
            {isDev && error?.message ? (
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  background: "#2a1111",
                  border: "1px solid #7f1d1d",
                  color: "#fca5a5",
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 12
                }}
              >
                {error.message}
                {error.digest ? `\nDigest: ${error.digest}` : ""}
              </pre>
            ) : null}
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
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
                href="/admin"
                style={{
                  height: 36,
                  padding: "0 16px",
                  display: "inline-flex",
                  alignItems: "center",
                  border: "1px solid #475569",
                  borderRadius: 6,
                  color: "#e2e8f0",
                  textDecoration: "none"
                }}
              >
                Admin dashboard
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
