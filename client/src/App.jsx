import { useCallback, useState } from "react";
import "./App.css";

const API = "/api/summarize";

async function summarizeText(text) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof data.error === "string"
        ? data.error
        : `Request failed (${res.status}).`;
    throw new Error(msg);
  }
  if (!data.ok || typeof data.summary !== "string") {
    throw new Error("Unexpected response from the server.");
  }
  return data.summary;
}

export default function App() {
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const text = input.trim();
      if (!text) {
        setError("Paste some text to summarize.");
        return;
      }
      setError("");
      setSummary("");
      setLoading(true);
      try {
        const out = await summarizeText(text);
        setSummary(out);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [input]
  );

  const clear = useCallback(() => {
    setInput("");
    setSummary("");
    setError("");
  }, []);

  return (
    <div className="layout">
      <header className="header">
        <h1 className="title">Text Summary</h1>
        <p className="tagline">
          Paste long text below and get a concise, readable summary powered by
          AI.
        </p>
      </header>

      <main className="main">
        <form className="card" onSubmit={onSubmit} noValidate>
          <label className="label" htmlFor="text-input">
            Your text
          </label>
          <textarea
            id="text-input"
            className="textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste paragraphs, notes, or an article here…"
            rows={10}
            disabled={loading}
            spellCheck
            aria-busy={loading}
            aria-describedby={error ? "form-error" : undefined}
          />

          {error ? (
            <div id="form-error" className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="actions">
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden />
                  Summarizing…
                </>
              ) : (
                "Summarize"
              )}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={clear}
              disabled={loading}
            >
              Clear
            </button>
          </div>
        </form>

        {(summary || loading) && (
          <section className="card card--output" aria-live="polite">
            <h2 className="output-heading">Summary</h2>
            {loading && !summary ? (
              <p className="muted skeleton-line">Generating summary…</p>
            ) : (
              <div className="summary-body">{summary}</div>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <span>MVP demo — MERN stack</span>
      </footer>
    </div>
  );
}
