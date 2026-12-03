import { problems } from "../data/problems.js";
import type { ProblemDetail, ProblemSummary, StoredProblem } from "../types/problem.js";

function toSummary(p: StoredProblem): ProblemSummary {
  return {
    id: p.id,
    slug: p.slug,
    number: p.number,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags,
  };
}

function toDetail(p: StoredProblem): ProblemDetail {
  return {
    ...toSummary(p),
    statement: p.statement,
    examples: p.examples,
    constraints: p.constraints,
    stubs: p.stubs,
    sampleTests: p.sampleTests,
    hintCount: p.hintCount,
  };
}

export const problemService = {
  list(): ProblemSummary[] {
    return problems.map(toSummary);
  },

  getBySlug(slug: string): ProblemDetail | undefined {
    const p = problems.find((x) => x.slug === slug);
    return p ? toDetail(p) : undefined;
  },

  getStored(slug: string): StoredProblem | undefined {
    return problems.find((x) => x.slug === slug);
  },
};
