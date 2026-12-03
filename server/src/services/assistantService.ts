import type { Language, StoredProblem } from "../types/problem.js";
import { completeChat } from "./llmClient.js";

export type AssistantState = {
  hintsRevealed: number;
  explained: boolean;
  approachShown: boolean;
  solutionRevealed: boolean;
};

export type AssistantMessage = {
  role: "assistant";
  content: string;
  kind: string;
  code?: string;
  language?: Language;
};

export type AssistantTurnResult = {
  messages: AssistantMessage[];
  state: AssistantState;
  provider: "curated" | "openai-compatible";
};

type Intent = "explain" | "hint" | "approach" | "solution" | "help" | "unknown";

function wantsFullSolution(text: string): boolean {
  const t = text.toLowerCase();
  return [
    /full\s+solution/,
    /complete\s+solution/,
    /show\s+(me\s+)?(the\s+)?(full\s+|complete\s+)?(code|solution)/,
    /give\s+(me\s+)?(the\s+)?(full\s+|complete\s+)?(code|solution)/,
    /reveal\s+(the\s+)?(solution|code)/,
    /spoiler/,
    /solution\s+code/,
  ].some((p) => p.test(t));
}

function classifyIntent(text: string): Intent {
  const t = text.toLowerCase().trim();
  if (wantsFullSolution(t)) return "solution";
  if (
    /optimal(\s+approach)?|approach|strategy|best\s+way|algorithm|complexity|outline\s+the\s+optimal/.test(
      t,
    )
  ) {
    return "approach";
  }
  if (/hint|nudge|stuck|next\s+hint|another\s+hint|clue/.test(t)) return "hint";
  if (
    /explain(\s+the\s+problem)?|simpl(e|y)\s+(terms|language|english)|plain\s+english|in\s+simple/.test(
      t,
    )
  ) {
    return "explain";
  }
  if (/help|what\s+can\s+you|options|menu/.test(t)) return "help";
  return "unknown";
}

function helpText(state: AssistantState, problem: StoredProblem): string {
  const hintLabel =
    state.hintsRevealed === 0
      ? "Get a hint"
      : state.hintsRevealed < problem.assistant.hints.length
        ? `Next hint (${state.hintsRevealed}/${problem.assistant.hints.length} used)`
        : "All hints used";
  return `Try one of these:\n• “Explain the problem”\n• “${hintLabel}”\n• “Optimal approach”\n• “Show full solution” *(only if you really want the code)*`;
}

function curatedRespond(
  problem: StoredProblem,
  userText: string,
  state: AssistantState,
  language: Language,
): AssistantTurnResult {
  const intent = classifyIntent(userText);
  const next = { ...state };
  const messages: AssistantMessage[] = [];

  switch (intent) {
    case "explain":
      next.explained = true;
      messages.push({ role: "assistant", kind: "explain", content: problem.assistant.explanation });
      messages.push({
        role: "assistant",
        kind: "help",
        content: "Want a hint next, or shall I outline the optimal approach?",
      });
      break;
    case "hint": {
      const total = problem.assistant.hints.length;
      if (next.hintsRevealed >= total) {
        messages.push({
          role: "assistant",
          kind: "hint",
          content: `You've seen all ${total} hints. I can explain the optimal approach next — still without dumping the full code unless you ask.`,
        });
      } else {
        const idx = next.hintsRevealed;
        next.hintsRevealed += 1;
        messages.push({
          role: "assistant",
          kind: "hint",
          content: `**Hint ${next.hintsRevealed}/${total}**\n\n${problem.assistant.hints[idx]}`,
        });
        messages.push({
          role: "assistant",
          kind: "help",
          content:
            next.hintsRevealed < total
              ? "Say “next hint” when you want another nudge."
              : "That was the last hint. Ask for the optimal approach when you're ready.",
        });
      }
      break;
    }
    case "approach":
      next.approachShown = true;
      messages.push({
        role: "assistant",
        kind: "approach",
        content: problem.assistant.optimalApproach,
      });
      messages.push({
        role: "assistant",
        kind: "help",
        content:
          "Try implementing from this outline. I still won't reveal the complete solution code unless you explicitly ask (e.g. “show full solution”).",
      });
      break;
    case "solution":
      next.solutionRevealed = true;
      messages.push({
        role: "assistant",
        kind: "solution",
        content:
          "You asked for the complete solution — here it is. Read it, then try rewriting it from memory.",
        code: problem.assistant.fullSolution[language],
        language,
      });
      break;
    case "help":
      messages.push({ role: "assistant", kind: "help", content: helpText(next, problem) });
      break;
    default:
      messages.push({
        role: "assistant",
        kind: "unknown",
        content: `I can help with this problem without spoiling it by default.\n\n${helpText(next, problem)}`,
      });
  }

  return { messages, state: next, provider: "curated" };
}

export const assistantService = {
  greeting(problem: StoredProblem): AssistantMessage {
    return {
      role: "assistant",
      kind: "greeting",
      content: `I'm your coach for **${problem.title}**. I can:\n\n1. Explain the problem in plain language\n2. Give hints one at a time\n3. Walk through the optimal approach\n\nI won't paste the full solution unless you explicitly ask for it.\n\nWhat do you want to start with?`,
    };
  },

  async turn(
    problem: StoredProblem,
    userText: string,
    state: AssistantState,
    language: Language,
  ): Promise<AssistantTurnResult> {
    // Always compute curated state transitions for consistent progressive disclosure.
    const curated = curatedRespond(problem, userText, state, language);
    const intent = classifyIntent(userText);

    // Optional live LLM polish — never used for full solution (keep gate deterministic).
    if (intent === "solution" || !process.env.CODEFORGE_LLM_API_KEY) {
      return curated;
    }

    try {
      const llm = await completeChat([
        {
          role: "system",
          content:
            "You are a coding interview coach. Be concise. Never paste complete solution code. Honor progressive hints. Return plain text only.",
        },
        {
          role: "user",
          content: `Problem: ${problem.title}\n\nStatement:\n${problem.statement}\n\nUser said: ${userText}\n\nCoach draft to refine (keep the same coaching intent, improve clarity):\n${curated.messages.map((m) => m.content).join("\n\n")}`,
        },
      ]);
      if (!llm) return curated;
      return {
        state: curated.state,
        provider: "openai-compatible",
        messages: [
          {
            role: "assistant",
            kind: curated.messages[0]?.kind ?? intent,
            content: llm.content,
          },
        ],
      };
    } catch {
      return curated;
    }
  },
};
