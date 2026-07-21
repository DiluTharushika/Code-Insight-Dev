import { useState } from "react";
import { api } from "./api";
import "./App.css";

function App() {
  const [prUrl, setPrUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const onReview = async () => {
    setError("");
    setResult(null);

    if (!prUrl.trim()) {
      setError("Please paste a GitHub Pull Request URL.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/api/review", { pr_url: prUrl.trim() });
      setResult(res.data);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "30px auto", padding: 16 }}>
      <h2>CodeInsight AI – PR Reviewer</h2>

      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <input
          style={{ flex: 1, padding: 10 }}
          placeholder="Paste GitHub PR URL (e.g. https://github.com/owner/repo/pull/123)"
          value={prUrl}
          onChange={(e) => setPrUrl(e.target.value)}
        />
        <button onClick={onReview} disabled={loading} style={{ padding: "10px 16px" }}>
          {loading ? "Reviewing..." : "Review"}
        </button>
      </div>

      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 20 }}>
          {result.warning && (
            <div style={{ background: "#fff3cd", padding: 12, borderRadius: 6 }}>
              <b>Warning:</b> {result.warning}
              <pre style={{ whiteSpace: "pre-wrap" }}>{result.ai_output}</pre>
            </div>
          )}

          {!result.warning && (
            <>
              <h3>Summary</h3>
              <p>{result.summary}</p>

              <h3>Risk Scores</h3>
              <pre>{JSON.stringify(result.risk_scores, null, 2)}</pre>

              <h3>Issues</h3>
              <pre>{JSON.stringify(result.issues, null, 2)}</pre>

              <h3>Test Suggestions</h3>
              <ul>
                {result.test_suggestions?.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;