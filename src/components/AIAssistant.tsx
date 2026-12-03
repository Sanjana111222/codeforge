import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  api,
  type AssistantMessage,
  type AssistantState,
  type Language,
} from "../api/client";

type Props = {
  slug: string;
  language: Language;
  hintCount: number;
};

type ChatMessage = AssistantMessage & { id: string; role: "user" | "assistant" };

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <span key={i} className="md-strong">
          {part.slice(2, -2)}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function initialState(): AssistantState {
  return {
    hintsRevealed: 0,
    explained: false,
    approachShown: false,
    solutionRevealed: false,
  };
}

export function AIAssistant({ slug, language, hintCount }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [state, setState] = useState<AssistantState>(initialState);
  const [provider, setProvider] = useState<string>("…");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setMessages([]);
    setState(initialState());
    setError(null);
    (async () => {
      try {
        const data = await api.assistantGreeting(slug);
        if (cancelled) return;
        setProvider(data.provider);
        setMessages([
          {
            id: `g-${Date.now()}`,
            role: "assistant",
            content: data.message.content,
            kind: data.message.kind,
          },
        ]);
      } catch (e) {
        if (!cancelled) setError(String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setBusy(true);
    setError(null);

    try {
      const data = await api.assistantTurn(slug, trimmed, language, state);
      setState(data.state);
      setProvider(data.provider);
      setMessages((m) => [
        ...m,
        ...data.messages.map((msg, i) => ({
          id: `a-${Date.now()}-${i}`,
          role: "assistant" as const,
          content: msg.content,
          kind: msg.kind,
          code: msg.code,
          language: msg.language,
        })),
      ]);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  const hintsLeft = Math.max(0, hintCount - state.hintsRevealed);
  const actions = [
    { id: "explain", label: "Explain", prompt: "Explain the problem in simple language" },
    {
      id: "hint",
      label: hintsLeft > 0 ? `Hint (${hintsLeft} left)` : "Hints done",
      prompt: "Give me a hint",
      disabled: hintsLeft <= 0,
    },
    { id: "approach", label: "Optimal approach", prompt: "Explain the optimal approach" },
    {
      id: "solution",
      label: "Full solution",
      prompt: "Show me the full solution code",
      danger: true,
    },
  ];

  return (
    <aside className="panel ai-panel" aria-label="AI coding assistant">
      <div className="panel-head">
        <h3>AI Coding Assistant</h3>
        <div className="ai-status">
          <span className="dot" aria-hidden />
          API · {provider}
        </div>
      </div>

      <div className="panel-body">
        <div className="sim-banner" role="note">
          POST /api/problems/{slug}/assistant/turn — server coach (curated; optional LLM via env).
        </div>
        {error ? (
          <div className="sim-banner" role="alert">
            {error}
          </div>
        ) : null}
        <div className="chat-stream" role="log" aria-live="polite">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-msg ${msg.role}`}>
              <div className="chat-bubble">
                {renderInline(msg.content)}
                {msg.code ? (
                  <div className="chat-code">
                    <header>
                      <span>{msg.language ?? language}</span>
                      <span>full solution</span>
                    </header>
                    <pre>{msg.code}</pre>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          {busy ? (
            <div className="chat-msg assistant">
              <div className="chat-bubble">Calling API…</div>
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="quick-actions">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`chip ${a.danger ? "danger" : ""}`}
            disabled={busy || a.disabled}
            onClick={() => void send(a.prompt)}
          >
            {a.label}
          </button>
        ))}
      </div>

      <form className="chat-input-row" onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for a hint, explanation…"
          aria-label="Message the assistant"
          disabled={busy}
        />
        <button className="btn btn-primary" type="submit" disabled={busy || !input.trim()}>
          Send
        </button>
      </form>
    </aside>
  );
}
