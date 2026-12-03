# Codeforge (full-stack)

Resume-ready LeetCode-style practice platform: **React UI + Express REST API**.

- Problems, sample judge, and AI coach are served over HTTP
- Coach uses curated server-side content with an optional OpenAI-compatible LLM plug-in (`CODEFORGE_LLM_API_KEY`)

## Quick start

```bash
# Terminal 1 — API (http://127.0.0.1:3001)
cd server && npm install && npm run dev

# Terminal 2 — UI (http://127.0.0.1:5173, proxies /api → 3001)
cd .. && npm install && npm run dev
```

## Architecture

```
React (Vite)  --fetch /api/*-->  Express API
                                   ├─ routes/
                                   ├─ services/  (problems, judge, assistant, llmClient)
                                   └─ data/      (curated problems)
```

See Project docs: `codeforge-fullstack-resume.md` for API list and resume framing.
