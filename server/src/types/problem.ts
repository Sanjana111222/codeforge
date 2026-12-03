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

export type StoredProblem = ProblemDetail & {
  assistant: {
    explanation: string;
    hints: string[];
    optimalApproach: string;
    fullSolution: Record<Language, string>;
  };
  /** JS function name expected in user code for the local judge */
  jsEntry: string;
  /** Serializable sample cases for the judge */
  cases: {
    id: string;
    description: string;
    args: unknown[];
    expected: unknown;
  }[];
};
