import type { Language, StoredProblem } from "../types/problem.js";

export type RunCaseResult = {
  id: string;
  description: string;
  pass: boolean;
  detail: string;
};

function deepEqual(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    // For index pairs like Two Sum, order may vary
    if (a.length === 2 && typeof a[0] === "number" && typeof b[0] === "number") {
      const as = [...(a as number[])].sort((x, y) => x - y);
      const bs = [...(b as number[])].sort((x, y) => x - y);
      return as[0] === bs[0] && as[1] === bs[1];
    }
    return a.every((v, i) => deepEqual(v, b[i]));
  }
  return Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);
}

function loadJsFunction(code: string, name: string): ((...args: unknown[]) => unknown) | null {
  try {
    // eslint-disable-next-line no-new-func
    const factory = new Function(
      `${code}\n; return typeof ${name} === "function" ? ${name} : null;`,
    );
    const fn = factory();
    return typeof fn === "function" ? fn : null;
  } catch {
    return null;
  }
}

export const judgeService = {
  runSamples(problem: StoredProblem, code: string, language: Language): RunCaseResult[] {
    if (language !== "javascript") {
      return problem.cases.map((c) => ({
        id: c.id,
        description: c.description,
        pass: false,
        detail:
          "Python execution is not enabled in this MVP judge — use JavaScript, or treat this as an API-shaped stub for a future sandboxed runner.",
      }));
    }

    const fn = loadJsFunction(code, problem.jsEntry);
    if (!fn) {
      return problem.cases.map((c) => ({
        id: c.id,
        description: c.description,
        pass: false,
        detail: `Could not find function ${problem.jsEntry}(...) in submitted code.`,
      }));
    }

    return problem.cases.map((c) => {
      try {
        const out = fn(...c.args);
        const pass = deepEqual(out, c.expected);
        return {
          id: c.id,
          description: c.description,
          pass,
          detail: pass
            ? `Got ${JSON.stringify(out)}`
            : `Expected ${JSON.stringify(c.expected)}, got ${JSON.stringify(out)}`,
        };
      } catch (e) {
        return {
          id: c.id,
          description: c.description,
          pass: false,
          detail: String(e),
        };
      }
    });
  },
};
