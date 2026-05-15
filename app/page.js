"use client";

import { useState } from "react";

export default function Home() {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ merchant: "", date: "", total: "", currency: "" });
  const [submitted, setSubmitted] = useState(null);
  const [history, setHistory] = useState([]);

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSubmitted(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const base64 = await fileToBase64(file);
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mediaType: file.type }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");

      setForm({
        merchant: json.data.merchant ?? "",
        date: json.data.date ?? "",
        total: json.data.total ?? "",
        currency: json.data.currency ?? "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    const entry = { ...form, id: Date.now() };
    setHistory([entry, ...history]);
    setSubmitted(entry);
    try {
      const stored = JSON.parse(localStorage.getItem("receipts") || "[]");
      localStorage.setItem("receipts", JSON.stringify([entry, ...stored]));
    } catch {}
  };

  const handleReset = () => {
    setPreview(null);
    setForm({ merchant: "", date: "", total: "", currency: "" });
    setSubmitted(null);
    setError(null);
  };

  const input = {
    width: "100%",
    padding: "10px 12px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: 8,
    color: "#f1f5f9",
    fontSize: 14,
    boxSizing: "border-box",
  };

  const label = { fontSize: 13, color: "#94a3b8", marginBottom: 6, display: "block" };

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
      <header style={{ marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>Receipt Auto-Fill</h1>
        <p style={{ color: "#94a3b8", marginTop: 8 }}>
          Upload a receipt image, AI extracts the fields, review and submit.
        </p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <section style={{ background: "#1e293b", padding: 20, borderRadius: 12, border: "1px solid #334155" }}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>1. Upload receipt</h2>
          <label
            htmlFor="file"
            style={{
              display: "block",
              border: "2px dashed #475569",
              borderRadius: 10,
              padding: 24,
              textAlign: "center",
              cursor: "pointer",
              background: "#0f172a",
            }}
          >
            {preview ? (
              <img src={preview} alt="receipt" style={{ maxWidth: "100%", maxHeight: 300, borderRadius: 6 }} />
            ) : (
              <span style={{ color: "#94a3b8" }}>Click to choose an image</span>
            )}
          </label>
          <input id="file" type="file" accept="image/*" onChange={handleUpload} style={{ display: "none" }} />
          {loading && <p style={{ color: "#60a5fa", marginTop: 12 }}>Extracting with Gemini…</p>}
          {error && <p style={{ color: "#f87171", marginTop: 12 }}>Error: {error}</p>}
          {preview && !loading && (
            <button
              onClick={handleReset}
              style={{
                marginTop: 12,
                padding: "8px 14px",
                background: "transparent",
                color: "#94a3b8",
                border: "1px solid #334155",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          )}
        </section>

        <section style={{ background: "#1e293b", padding: 20, borderRadius: 12, border: "1px solid #334155" }}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>2. Review & submit</h2>

          <label style={label}>Merchant name</label>
          <input
            style={input}
            value={form.merchant}
            onChange={(e) => setForm({ ...form, merchant: e.target.value })}
          />

          <label style={{ ...label, marginTop: 14 }}>Date</label>
          <input
            style={input}
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginTop: 14 }}>
            <div>
              <label style={label}>Total</label>
              <input
                style={input}
                type="number"
                step="0.01"
                value={form.total}
                onChange={(e) => setForm({ ...form, total: e.target.value })}
              />
            </div>
            <div>
              <label style={label}>Currency</label>
              <input
                style={input}
                maxLength={3}
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!form.merchant && !form.total}
            style={{
              marginTop: 20,
              width: "100%",
              padding: "12px",
              background: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              opacity: !form.merchant && !form.total ? 0.5 : 1,
            }}
          >
            Submit
          </button>

          {submitted && (
            <div style={{ marginTop: 16, padding: 12, background: "#064e3b", borderRadius: 8, fontSize: 13 }}>
              ✓ Saved: {submitted.merchant} — {submitted.currency} {submitted.total}
            </div>
          )}
        </section>
      </div>

      {history.length > 0 && (
        <section style={{ marginTop: 32, background: "#1e293b", padding: 20, borderRadius: 12, border: "1px solid #334155" }}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Saved receipts (in-memory + localStorage)</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "#94a3b8" }}>
                <th style={{ padding: 8 }}>Merchant</th>
                <th style={{ padding: 8 }}>Date</th>
                <th style={{ padding: 8 }}>Total</th>
                <th style={{ padding: 8 }}>Currency</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} style={{ borderTop: "1px solid #334155" }}>
                  <td style={{ padding: 8 }}>{h.merchant}</td>
                  <td style={{ padding: 8 }}>{h.date}</td>
                  <td style={{ padding: 8 }}>{h.total}</td>
                  <td style={{ padding: 8 }}>{h.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
