import cors from "cors";
import express from "express";
import { problemsRouter } from "./routes/problems.js";
import { runRouter } from "./routes/run.js";
import { assistantRouter } from "./routes/assistant.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "codeforge-api",
    llmConfigured: Boolean(process.env.CODEFORGE_LLM_API_KEY),
  });
});

app.use("/api/problems", problemsRouter);
app.use("/api/problems/:slug/run", runRouter);
app.use("/api/problems/:slug/assistant", assistantRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Codeforge API listening on http://127.0.0.1:${PORT}`);
});
