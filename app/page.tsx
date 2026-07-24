"use client";

import { useState, useMemo } from "react";

type Severity = "low" | "medium" | "high";

interface Flag {
  id: string;
  clause_excerpt: string;
  issue: string;
  severity: Severity;
  suggestion: string;
}

interface AnalysisResult {
  overall_risk_score: number;
  summary: string;
  flags: Flag[];
}

const SAMPLE = `Freelance Design Agreement

This agreement is between Client and Designer for the creation of a
brand identity package including logo, color palette, and style guide.

Designer will complete the work and deliver final files. Client will
pay Designer upon satisfactory completion of the project. Revisions
will be made until the Client is fully satisfied with the result.

Designer grants Client full ownership of all work, including drafts,
concepts, and unused directions, upon commencement of the project.

Project must be completed within 5 business days of signing.`;

function riskLabel(score: number): { label: string; tone: string } {
  if (score >= 60) return { label: "High risk", tone: "high" };
  if (score >= 30) return { label: "Medium risk", tone: "medium" };
  return { label: "Low risk", tone: "low" };
}

function renderMarkedUpDocument(
  text: string,
  flags: Flag[],
  activeId: string | null,
  onSelect: (id: string) => void
) {
  if (flags.length === 0) return <>{text}</>;

  type Match = { start: number; end: number; flag: Flag };
  const matches: Match[] = [];

  for (const flag of flags) {
    const idx = text.indexOf(flag.clause_excerpt);
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + flag.clause_excerpt.length, flag });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  matches.forEach((m, i) => {
    if (m.start < cursor) return;
    if (m.start > cursor) nodes.push(text.slice(cursor, m.start));
    nodes.push(
      <span
        key={m.flag.id + i}
        className={`flag-mark severity-${m.flag.severity} ${
          activeId === m.flag.id ? "active" : ""
        }`}
        onClick={() => onSelect(m.flag.id)}
      >
        {text.slice(m.start, m.end)}
      </span>
    );
    cursor = m.end;
  });

  if (cursor < text.length) nodes.push(text.slice(cursor));

  return <>{nodes}</>;
}

export default function Home() {
  const [contractText, setContractText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const risk = useMemo(
    () => (result ? riskLabel(result.overall_risk_score) : null),
    [result]
  );

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveId(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const activeFlag = result?.flags.find((f) => f.id === activeId) ?? null;
  void activeFlag;

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
      <header className="mb-10 flex items-baseline justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight" style={{ color: "var(--ink)" }}>
            Redline
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>
            Paste a contract or brief. See what&apos;s risky before you sign.
          </p>
        </div>
        {!result && (
          <button
            onClick={() => setContractText(SAMPLE)}
            className="text-xs underline underline-offset-2"
            style={{ color: "var(--ink-faint)" }}
          >
            Try a sample
          </button>
        )}
      </header>

      {!result && (
        <div>
          <textarea
            value={contractText}
            onChange={(e) => setContractText(e.target.value)}
            placeholder="Paste your freelance contract, client brief, or work agreement here..."
            rows={14}
            className="doc-font w-full text-sm leading-relaxed p-6 rounded-md focus:outline-none"
            style={{
              background: "#fff",
              border: "1px solid var(--line-strong)",
              color: "var(--ink)",
            }}
          />
          <div className="mt-4 flex items-center gap-4">
            <button
              onClick={handleAnalyze}
              disabled={loading || contractText.trim().length < 20}
              className="px-5 py-2.5 text-sm font-medium rounded-md disabled:opacity-40"
              style={{ background: "var(--ink)", color: "var(--paper)" }}
            >
              {loading ? "Marking up…" : "Analyze contract"}
            </button>
            {error && (
              <span className="text-sm" style={{ color: "var(--coral-text)" }}>
                {error}
              </span>
            )}
          </div>
        </div>
      )}

      {result && (
        <div>
          <div
            className="flex items-center justify-between mb-6 pb-6"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <div>
              <p className="text-xs uppercase tracking-wide" style={{ color: "var(--ink-faint)" }}>
                Overall risk
              </p>
              <p className="text-2xl font-medium mt-1">
                {result.overall_risk_score}
                <span className="text-sm font-normal" style={{ color: "var(--ink-soft)" }}>
                  {" "}/ 100
                </span>
              </p>
            </div>
            <span
              className="text-xs px-3 py-1 rounded-md font-medium"
              style={{
                background:
                  risk?.tone === "high"
                    ? "var(--coral-soft)"
                    : risk?.tone === "medium"
                    ? "var(--amber-soft)"
                    : "var(--line)",
                color:
                  risk?.tone === "high"
                    ? "var(--coral-text)"
                    : risk?.tone === "medium"
                    ? "var(--amber-text)"
                    : "var(--ink-soft)",
              }}
            >
              {risk?.label}
            </span>
            <button
              onClick={() => {
                setResult(null);
                setActiveId(null);
              }}
              className="text-xs underline underline-offset-2"
              style={{ color: "var(--ink-faint)" }}
            >
              Analyze another
            </button>
          </div>

          <p className="text-sm mb-8" style={{ color: "var(--ink-soft)" }}>
            {result.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-8">
            <div
              className="doc-font text-sm leading-loose p-6 rounded-md whitespace-pre-wrap"
              style={{ background: "#fff", border: "1px solid var(--line-strong)" }}
            >
              {renderMarkedUpDocument(contractText, result.flags, activeId, setActiveId)}
            </div>

            <div className="flex flex-col gap-3">
              {result.flags.length === 0 && (
                <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                  No major risks found.
                </p>
              )}
              {result.flags.map((flag) => (
                <button
                  key={flag.id}
                  onClick={() => setActiveId(flag.id)}
                  className="text-left p-4 rounded-md transition"
                  style={{
                    background: activeId === flag.id ? "var(--paper)" : "#fff",
                    border:
                      activeId === flag.id
                        ? "1.5px solid var(--ink)"
                        : "1px solid var(--line)",
                  }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="text-[11px] px-2 py-0.5 rounded font-medium"
                      style={{
                        background:
                          flag.severity === "high"
                            ? "var(--coral-soft)"
                            : flag.severity === "medium"
                            ? "var(--amber-soft)"
                            : "var(--line)",
                        color:
                          flag.severity === "high"
                            ? "var(--coral-text)"
                            : flag.severity === "medium"
                            ? "var(--amber-text)"
                            : "var(--ink-soft)",
                      }}
                    >
                      {flag.severity}
                    </span>
                  </div>
                  <p className="text-sm font-medium mb-1">{flag.issue}</p>
                  {activeId === flag.id && (
                    <p className="text-xs mt-2 pt-2" style={{ color: "var(--ink-soft)", borderTop: "1px solid var(--line)" }}>
                      <span className="font-medium" style={{ color: "var(--ink)" }}>
                        Try instead:{" "}
                      </span>
                      {flag.suggestion}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
