import { Router } from "express";
import { problemService } from "../services/problemService.js";

export const problemsRouter = Router();

problemsRouter.get("/", (_req, res) => {
  res.json({ problems: problemService.list() });
});

problemsRouter.get("/:slug", (req, res) => {
  const problem = problemService.getBySlug(req.params.slug);
  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }
  res.json({ problem });
});
