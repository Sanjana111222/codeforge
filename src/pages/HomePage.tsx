import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type ProblemSummary } from "../api/client";
import { Topbar } from "../components/Topbar";

export function HomePage() {
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.listProblems();
        if (!cancelled) {
          setProblems(data.problems);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app-shell">
      <Topbar
        trailing={
          <span className="pill">
            {loading ? "Loading…" : `${problems.length} curated problems`}
          </span>
        }
      />

      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker">Full-stack · REST · Coach</div>
            <h1>
              Codeforge
              <br />
              <em>Solve with a coach,</em>
              <br />
              not a spoiler.
            </h1>
            <p className="hero-lead">
              Practice platform with a real Express API: problems, sample judge, and an AI coach
              served over HTTP — built for a resume-ready full-stack story.
            </p>
            <div className="cta-row">
              <a className="btn btn-primary" href="#problems">
                Browse problems
              </a>
              <Link className="btn btn-ghost" to="/problems/two-sum">
                Open Two Sum
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden>
            <div className="hero-panel">
              <div className="hero-panel-bar">
                <span>GET /api/problems</span>
                <span className="pill accent">REST</span>
              </div>
              <div className="hero-chat">
                <div className="bubble user">Explain Two Sum simply</div>
                <div className="bubble assistant">
                  Find two indices whose values add up to the target. One pair is guaranteed —
                  no reuse of the same index.
                </div>
                <div className="bubble user">POST /api/problems/two-sum/assistant/turn</div>
                <div className="bubble assistant">
                  <strong>Hint 1/3</strong> — Ask whether you’ve already seen{" "}
                  <code>target − current</code>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="problems">
        <div className="section-head">
          <div>
            <h2>Problem set</h2>
            <p>Loaded from the Codeforge API — open any problem to code beside the coach.</p>
          </div>
        </div>

        {error ? (
          <div className="sim-banner" role="alert">
            API error: {error}. Start the server with `npm run dev --prefix server`.
          </div>
        ) : null}

        <div className="problem-list">
          {problems.map((p) => (
            <Link key={p.id} to={`/problems/${p.slug}`} className="problem-row">
              <span className="problem-num">{p.number}.</span>
              <div>
                <div className="problem-title">{p.title}</div>
                <div className="problem-tags problem-tags-cell">
                  {p.tags.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="problem-tags-cell" aria-hidden>
                {p.tags.slice(0, 2).map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
              <span className={`diff ${p.difficulty}`}>{p.difficulty}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
