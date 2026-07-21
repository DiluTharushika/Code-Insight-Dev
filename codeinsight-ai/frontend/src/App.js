import { useState, useEffect } from "react";
import { api } from "./api";
import "./App.css";

const RISK_KEYS = ["bug_risk", "security_risk"];

function toneFor(key, value) {
  const v = String(value).toLowerCase();

  if (key === "overall") {
    const n = Number(value);
    if (!Number.isNaN(n)) return n <= 3 ? "good" : n <= 6 ? "warn" : "bad";
  }

  if (RISK_KEYS.includes(key)) {
    if (v === "low") return "good";
    if (v === "medium" || v === "moderate") return "warn";
    return "bad";
  }

  if (["excellent", "high", "good"].includes(v)) return "good";
  if (["medium", "moderate", "fair"].includes(v)) return "warn";
  return "bad";
}

function severityTone(sev) {
  const v = String(sev).toLowerCase();
  if (v === "low") return "good";
  if (v === "medium") return "warn";
  return "bad";
}

function labelize(key) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// Inline logo mark — a bracket/checkmark hybrid, no external asset needed
function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#logoGrad)" />
      <path
        d="M15 13L9 20L15 27"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 13L31 20L25 27"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 24.5L21.5 15.5"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

function App() {
  const [prUrl, setPrUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("ci-theme") || "dark");

  useEffect(() => {
    localStorage.setItem("ci-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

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
    <div className="page" data-theme={theme}>
      <div className="bg-glow" />

      <header className="site-header">
        <div className="header-inner">
          <div className="header-brand">
            <Logo />
            <div className="header-brand-text">
              <span className="header-title">CodeInsight AI</span>
              <span className="header-subtitle">PR Reviewer</span>
            </div>
          </div>

          <div className="header-actions">
            <a
              className="header-link"
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title="Toggle light / dark"
            >
              <span className={`toggle-track ${theme}`}>
                <span className="toggle-thumb">{theme === "dark" ? "🌙" : "☀️"}</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="terminal">
          <div className="titlebar">
            <div className="dots">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
            </div>
            <span className="titlebar-label">codeinsight-ai — pr-reviewer</span>
          </div>

          <div className="terminal-body">
            <div className="input-row">
              <input
                className="pr-input"
                placeholder="https://github.com/owner/repo/pull/123"
                value={prUrl}
                onChange={(e) => setPrUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onReview()}
              />
              <button className="review-btn" onClick={onReview} disabled={loading}>
                {loading ? (
                  <span className="btn-loading">
                    <span className="spinner" />
                    Reviewing…
                  </span>
                ) : (
                  "Review"
                )}
              </button>
            </div>

            {error && <div className="error-banner">{error}</div>}

            {loading && (
              <div className="loading-panel">
                <div className="loading-line" />
                <div className="loading-line short" />
                <div className="loading-line" />
              </div>
            )}

            {result && (
              <div className="results">
                {result.warning && (
                  <div className="warning-banner fade-in">
                    <b>Warning:</b> {result.warning}
                    <pre className="raw-block">{result.ai_output}</pre>
                  </div>
                )}

                {!result.warning && (
                  <>
                    <section className="block fade-in" style={{ animationDelay: "0.05s" }}>
                      <h2 className="block-title">Summary</h2>
                      <p className="summary-text">{result.summary}</p>
                    </section>

                    <section className="block fade-in" style={{ animationDelay: "0.15s" }}>
                      <h2 className="block-title">Risk Scores</h2>
                      <div className="badge-grid">
                        {result.risk_scores &&
                          Object.entries(result.risk_scores).map(([key, value], i) => (
                            <div
                              className={`badge tone-${toneFor(key, value)}`}
                              key={key}
                              style={{ animationDelay: `${0.2 + i * 0.05}s` }}
                            >
                              <span className="badge-label">{labelize(key)}</span>
                              <span className="badge-value">{String(value)}</span>
                            </div>
                          ))}
                      </div>
                    </section>

                    <section className="block fade-in" style={{ animationDelay: "0.25s" }}>
                      <h2 className="block-title">Issues</h2>
                      {result.issues?.length ? (
                        <div className="issue-list">
                          {result.issues.map((issue, idx) => (
                            <div
                              className={`issue-card tone-${severityTone(issue.severity)}`}
                              key={idx}
                              style={{ animationDelay: `${0.3 + idx * 0.06}s` }}
                            >
                              <div className="issue-head">
                                <span className="issue-file">
                                  {issue.file}
                                  {issue.line ? `:${issue.line}` : ""}
                                </span>
                                <span className={`severity-chip tone-${severityTone(issue.severity)}`}>
                                  {issue.severity}
                                </span>
                              </div>
                              <p className="issue-message">{issue.message}</p>
                              {issue.suggestion && (
                                <p className="issue-suggestion">
                                  <span className="suggestion-label">Suggestion</span>
                                  {issue.suggestion}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="empty-note">No issues found.</p>
                      )}
                    </section>

                    <section className="block fade-in" style={{ animationDelay: "0.35s" }}>
                      <h2 className="block-title">Test Suggestions</h2>
                      <ul className="test-list">
                        {result.test_suggestions?.map((t, idx) => (
                          <li key={idx} style={{ animationDelay: `${0.4 + idx * 0.05}s` }}>
                            <span className="test-marker">▢</span>
                            {t}
                          </li>
                        ))}
                      </ul>
                    </section>
                  </>
                )}
              </div>
            )}

            {!result && !loading && (
              <p className="hint-text">Paste a PR URL above and hit Review to get started.</p>
            )}
          </div>
        </div>

        <footer className="site-footer">
          Built with CodeInsight AI · Automated PR analysis
        </footer>
      </main>
    </div>
  );
}

export default App;
