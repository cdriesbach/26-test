"use client";

import { useState } from "react";

type Action = "rewrite" | "summarize" | "actions";

export default function Home() {
  const [text, setText] = useState("");
  const [action, setAction] = useState<Action>("rewrite");
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    setError(null);
    setResult("");

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, action }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      setResult(data.result || "");
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 800, margin: "40px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
        AI Text Helper (hi Sarah!)
      </h1>

      <p style={{ marginBottom: 16, opacity: 0.8 }}>
        Paste text, choose an action, get a result.
      </p>

      <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>
        Input
      </label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Paste something here…"
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 10,
          border: "1px solid #ccc",
          marginBottom: 12,
        }}
      />

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <label style={{ fontWeight: 600 }}>Action</label>
        <select
          value={action}
          onChange={(e) => setAction(e.target.value as Action)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="rewrite">Rewrite (clear + concise)</option>
          <option value="summarize">Summarize (5 bullets)</option>
          <option value="actions">Extract action items</option>
        </select>

        <button
          onClick={run}
          disabled={loading || text.trim().length === 0}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #ccc",
            cursor: loading ? "default" : "pointer",
          }}
        >
          {loading ? "Working…" : "Run"}
        </button>

        <span style={{ marginLeft: "auto", opacity: 0.7 }}>
          {text.length}/3000
        </span>
      </div>

      {error && (
        <div style={{ marginTop: 16, color: "crimson" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <>
          <h2 style={{ marginTop: 24, fontSize: 18, fontWeight: 700 }}>
            Output
          </h2>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              padding: 12,
              borderRadius: 10,
              border: "1px solid #ccc",
              marginTop: 8,
            }}
          >
            {result}
          </pre>
        </>
      )}
    </main>
  );
}