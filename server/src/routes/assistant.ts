import { Router } from "express";
import { z } from "zod";
import { problemService } from "../services/problemService.js";
import { assistantService } from "../services/assistantService.js";

export const assistantRouter = Router({ mergeParams: true });

const turnSchema = z.object({
  message: z.string().min(1),
  language: z.enum(["javascript", "python"]).default("javascript"),
  state: z
    .object({
      hintsRevealed: z.number().int().nonnegative(),
      explained: z.boolean(),
      approachShown: z.boolean(),
      solutionRevealed: z.boolean(),
    })
    .default({
      hintsRevealed: 0,
      explained: false,
      approachShown: false,
      solutionRevealed: false,
    }),
});

assistantRouter.get("/greeting", (req, res) => {
  const slug = req.params.slug as string;
  const problem = problemService.getStored(slug);
  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }
  res.json({
    message: assistantService.greeting(problem),
    provider: process.env.CODEFORGE_LLM_API_KEY ? "openai-compatible-ready" : "curated",
  });
});

assistantRouter.post("/turn", async (req, res) => {
  const slug = req.params.slug as string;
  const problem = problemService.getStored(slug);
  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  const parsed = turnSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
    return;
  }

  try {
    const result = await assistantService.turn(
      problem,
      parsed.data.message,
      parsed.data.state,
      parsed.data.language,
    );
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});
