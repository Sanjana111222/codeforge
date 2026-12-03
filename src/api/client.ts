export type Difficulty = "Easy" | "Medium" | "Hard";
export type Language = "javascript" | "python";

export type ProblemSummary = {
  id: string;
  slug: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  tags: string[];
};

export type ProblemDetail = ProblemSummary & {
  statement: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  stubs: Record<Language, string>;
  sampleTests: { id: string; description: string }[];
  hintCount: number;
};

export type RunResult = {
  id: string;
  description: string;
  pass: boolean;
  detail: string;
};

export type AssistantState = {
  hintsRevealed: number;
  explained: boolean;
  approachShown: boolean;
  solutionRevealed: boolean;
};

export type AssistantMessage = {
  role: "assistant" | "user";
  content: string;
  kind?: string;
  code?: string;
  language?: Language;
};

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ ok: boolean; llmConfigured: boolean }>("/health"),

  listProblems: () => request<{ problems: ProblemSummary[] }>("/problems"),

  getProblem: (slug: string) => request<{ problem: ProblemDetail }>(`/problems/${slug}`),

  runSamples: (slug: string, code: string, language: Language) =>
    request<{ mode: string; note: string; results: RunResult[] }>(`/problems/${slug}/run`, {
      method: "POST",
      body: JSON.stringify({ code, language }),
    }),

  assistantGreeting: (slug: string) =>
    request<{ message: AssistantMessage; provider: string }>(`/problems/${slug}/assistant/greeting`),

  assistantTurn: (
    slug: string,
    message: string,
    language: Language,
    state: AssistantState,
  ) =>
    request<{
      messages: AssistantMessage[];
      state: AssistantState;
      provider: string;
    }>(`/problems/${slug}/assistant/turn`, {
      method: "POST",
      body: JSON.stringify({ message, language, state }),
    }),
};
