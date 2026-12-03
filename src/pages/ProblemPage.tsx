import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api, type Language, type ProblemDetail, type RunResult } from "../api/client";
import { AIAssistant } from "../components/AIAssistant";
import { CodeEditor } from "../components/CodeEditor";
import { Topbar } from "../components/Topbar";

export function ProblemPage() {
  const { slug } = useParams();
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [language, setLanguage] = useState<Language>("javascript");
  const [codeByLang, setCodeByLang] = useState<Record<Language, string> | null>(null);
  const [results, setResults] = useState<RunResult[] | null>(null);
  const [runNote, setRunNote] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoadError(null);
    setNotFound(false);
    setProblem(null);
    setCodeByLang(null);
    setResults(null);
    (async () => {
      try {
        const data = await api.getProblem(slug);
        if (cancelled) return;
        setProblem(data.problem);
        setCodeByLang({ ...data.problem.stubs });
      } catch (e) {
        if (cancelled) return;
        const msg = String(e);
        if (msg.includes("404")) setNotFound(true);
        else setLoadError(msg);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const codeMap = useMemo(() => {
    if (!problem) return null;
    return codeByLang ?? { ...problem.stubs };
  }, [problem, codeByLang]);

  if (notFound) return <Navigate to="/" replace />;

  if (loadError) {
    return (
      <div className="app-shell">
        <Topbar />
        <div className="section">
          <div className="sim-banner" role="alert">
            Failed to load problem from API: {loadError}
          </div>
          <Link to="/">← Back</Link>
        </div>
      </div>
    );
  }

  if (!problem || !codeMap || !slug) {
    return (
      <div className="app-shell">
        <Topbar />
        <div className="section">
          <p className="prose">Loading problem from GET /api/problems/{slug}…</p>
        </div>
      </div>
    );
  }

  const code = codeMap[language];

  function setCode(next: string) {
    setCodeByLang({ ...codeMap!, [language]: next });
  }

  function onLanguageChange(next: Language) {
    setLanguage(next);
    setResults(null);
  }

  async function runSamples() {
    setRunning(true);
    try {
      const data = await api.runSamples(slug!, code, language);
      setResults(data.results);
      setRunNote(data.note);
    } catch (e) {
      setResults(null);
      setRunNote(String(e));
    } finally {
      setRunning(false);
    }
  }

  function resetStub() {
    setCodeByLang({ ...codeMap!, [language]: problem!.stubs[language] });
    setResults(null);
  }

  return (
    <div className="app-shell">
      <Topbar
        trailing={
          <Link to="/" className="back-link">
            ← All problems
          </Link>
        }
      />

      <div className="workspace">
        <section className="panel" aria-label="Problem statement">
          <div className="panel-head">
            <h2>Problem</h2>
            <span className={`diff ${problem.difficulty}`}>{problem.difficulty}</span>
          </div>
          <div className="panel-body">
            <div className="sim-banner" role="note">
              Loaded via REST · GET /api/problems/{problem.slug}
            </div>
            <div className="problem-meta">
              <h1>
                {problem.number}. {problem.title}
              </h1>
              {problem.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <div className="prose">{problem.statement}</div>

            <div className="example">
              <h4>Examples</h4>
              {problem.examples.map((ex, i) => (
                <div key={i} className="example-card">
                  <div>
                    <span className="label">Input:</span>
                    {ex.input}
                  </div>
                  <div>
                    <span className="label">Output:</span>
                    {ex.output}
                  </div>
                  {ex.explanation ? (
                    <div
                      style={{
                        marginTop: "0.35rem",
                        color: "var(--text-muted)",
                        fontFamily: "var(--font)",
                      }}
                    >
                      <span className="label">Explanation:</span>
                      {ex.explanation}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="constraint-list">
              <h4>Constraints</h4>
              <ul>
                {problem.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="panel" aria-label="Code editor">
          <div className="panel-head">
            <h2>Editor</h2>
            <div className="editor-toolbar">
              <label>
                <span className="visually-hidden">Language</span>
                <select
                  className="select"
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value as Language)}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                </select>
              </label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetStub}>
                Reset
              </button>
            </div>
          </div>

          <CodeEditor value={code} language={language} onChange={setCode} />

          <div className="run-bar">
            <span className="run-note">
              POST /api/problems/{slug}/run — server sample judge (not a full OJ sandbox).
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void runSamples()}
              disabled={running}
            >
              {running ? "Running…" : "Run samples"}
            </button>
          </div>

          {runNote && !results ? (
            <div className="results">
              <div className="result-row">{runNote}</div>
            </div>
          ) : null}

          {results ? (
            <div className="results" aria-live="polite">
              {runNote ? (
                <div className="result-row" style={{ color: "var(--text-faint)" }}>
                  {runNote}
                </div>
              ) : null}
              {results.map((r) => (
                <div key={r.id} className="result-row">
                  <span className={`badge ${r.pass ? "pass" : "fail"}`}>
                    {r.pass ? "PASS" : "FAIL"}
                  </span>
                  <span>
                    {r.description}
                    <br />
                    <span style={{ color: "var(--text-faint)" }}>{r.detail}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <AIAssistant slug={slug} language={language} hintCount={problem.hintCount} />
      </div>
    </div>
  );
}
