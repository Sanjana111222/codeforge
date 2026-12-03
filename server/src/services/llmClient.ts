/**
 * Pluggable LLM client.
 * - If CODEFORGE_LLM_API_KEY (+ optional CODEFORGE_LLM_URL / CODEFORGE_LLM_MODEL) are set,
 *   calls an OpenAI-compatible chat completions endpoint.
 * - Otherwise returns null so the assistant service uses curated server-side content.
 */

export type LlmMessage = { role: "system" | "user" | "assistant"; content: string };

export type LlmResult = {
  content: string;
  provider: "openai-compatible" | "curated-fallback";
};

export async function completeChat(messages: LlmMessage[]): Promise<LlmResult | null> {
  const apiKey = process.env.CODEFORGE_LLM_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.CODEFORGE_LLM_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.CODEFORGE_LLM_MODEL ?? "gpt-4o-mini";

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LLM provider error ${res.status}: ${body.slice(0, 240)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("LLM provider returned empty content");

  return { content, provider: "openai-compatible" };
}
