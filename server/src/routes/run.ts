import { Router } from "express";
import { z } from "zod";
import { problemService } from "../services/problemService.js";
import { judgeService } from "../services/judgeService.js";

export const runRouter = Router({ mergeParams: true });

const bodySchema = z.object({
  code: z.string().min(1),
  language: z.enum(["javascript", "python"]),
});

runRouter.post("/", (req, res) => {
  const slug = req.params.slug as string;
  const problem = problemService.getStored(slug);
  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
    return;
  }

  const results = judgeService.runSamples(problem, parsed.data.code, parsed.data.language);
  res.json({
    mode: "sample-judge",
    note: "Server-side sample runner (not a full online judge sandbox).",
    results,
  });
});
