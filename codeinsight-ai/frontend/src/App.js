import { useState, useEffect } from "react";
import { api } from "./api";
import "./App.css";

const RISK_KEYS = ["bug_risk", "security_risk"];
const HISTORY_KEY = "ci-history";
const MAX_HISTORY = 8;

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

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    // storage full or unavailable — silently skip
  }
}

function timeAgo(ts) {
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function shortenUrl(url) {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
  if (!match) return url;
  const [, owner, repo, num] = match;
  return `${owner}/${repo} #${num}`;
}

function buildMarkdown(url, result) {
  const lines = [];
  lines.push(`# PR Review — ${shortenUrl(url)}`);
  lines.push("");
  lines.push(url);
  lines.push("");

  if (result.warning) {
    lines.push(`> **Warning:** ${result.warning}`);
    lines.push("");
    if (result.ai_output) {
      lines.push("```");
      lines.push(result.ai_output);
      lines.push("```");
    }
    return lines.join("\n");
  }

  lines.push("## Summary");
  lines.push(result.summary || "—");
  lines.push("");

  if (result.risk_scores) {
    lines.push("## Risk Scores");
    lines.push("| Metric | Value |");
    lines.push("| --- | --- |");
    Object.entries(result.risk_scores).forEach(([k, v]) => {
      lines.push(`| ${labelize(k)} | ${v} |`);
    });
    lines.push("");
  }

  if (result.issues?.length) {
    lines.push("## Issues");
    result.issues.forEach((issue) => {
      const loc = issue.line ? `${issue.file}:${issue.line}` : issue.file;
      lines.push(`- **[${String(issue.severity).toUpperCase()}] ${loc}** — ${issue.message}`);
      if (issue.suggestion) lines.push(`  - Suggestion: ${issue.suggestion}`);
    });
    lines.push("");
  } else {
    lines.push("## Issues");
    lines.push("No issues found.");
    lines.push("");
  }

  if (result.test_suggestions?.length) {
    lines.push("## Test Suggestions");
    result.test_suggestions.forEach((t) => lines.push(`- ${t}`));
  }

  return lines.join("\n");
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
      <path d="M15 13L9 20L15 27" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25 13L31 20L25 27" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 24.5L21.5 15.5" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  );
}

function App() {
  const [prUrl, setPrUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("ci-theme") || "dark");
  const [history, setHistory] = useState(() => loadHistory());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    localStorage.setItem("ci-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const addToHistory = (url, data) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.url !== url);
      const next = [{ url, result: data, ts: Date.now() }, ...filtered].slice(0, MAX_HISTORY);
      saveHistory(next);
      return next;
    });
  };

  const onReview = async () => {
    setError("");
    setResult(null);
    setCopied(false);

    if (!prUrl.trim()) {
      setError("Please paste a GitHub Pull Request URL.");
      return;
    }

    const cleanUrl = prUrl.trim();

    try {
      setLoading(true);
      const res = await api.post("/api/review", { pr_url: cleanUrl });
      setResult(res.data);
      if (!res.data?.warning) {
        addToHistory(cleanUrl, res.data);
      }
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (item) => {
    setPrUrl(item.url);
    setResult(item.result);
    setError("");
    setCopied(false);
  };

  const clearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const copyMarkdown = async () => {
    if (!result || result.warning) return;
    const md = buildMarkdown(prUrl.trim(), result);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Couldn't copy to clipboard — your browser may be blocking it.");
    }
  };

  const downloadMarkdown = () => {
    if (!result || result.warning) return;
    const md = buildMarkdown(prUrl.trim(), result);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pr-review-${shortenUrl(prUrl.trim()).replace(/[^\w-]+/g, "-")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    if (!result || result.warning) return;
    document.body.classList.add("printing-report");
    window.print();
  };

  useEffect(() => {
    const cleanup = () => document.body.classList.remove("printing-report");
    window.addEventListener("afterprint", cleanup);
    return () => window.removeEventListener("afterprint", cleanup);
  }, []);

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
            <a className="header-link" href="https://github.com" target="_blank" rel="noreferrer">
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

            {history.length > 0 && (
              <div className="history-row">
                <div className="history-chips">
                  {history.map((item) => (
                    <button
                      key={item.url}
                      className="history-chip"
                      onClick={() => loadFromHistory(item)}
                      title={item.url}
                    >
                      <span className="history-chip-name">{shortenUrl(item.url)}</span>
                      <span className="history-chip-time">{timeAgo(item.ts)}</span>
                    </button>
                  ))}
                </div>
                <button className="history-clear" onClick={clearHistory}>
                  Clear
                </button>
              </div>
            )}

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
                    <div className="results-toolbar fade-in">
                      <button className="copy-btn" onClick={copyMarkdown}>
                        {copied ? "Copied ✓" : "Copy as Markdown"}
                      </button>
                      <button className="copy-btn" onClick={downloadMarkdown}>
                        Download .md
                      </button>
                      <button className="copy-btn copy-btn-primary" onClick={downloadPDF}>
                        Download PDF
                      </button>
                    </div>

                    <div className="print-header">
                      <div className="print-header-brand">
                        <Logo size={26} />
                        <span>CodeInsight AI — PR Reviewer</span>
                      </div>
                      <div className="print-header-meta">
                        <span>
                          <strong>Repository:</strong> {shortenUrl(prUrl.trim())}
                        </span>
                        <span>
                          <strong>PR URL:</strong> {prUrl.trim()}
                        </span>
                        <span>
                          <strong>Generated:</strong>{" "}
                          {new Date().toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                      <hr className="print-header-rule" />
                    </div>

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