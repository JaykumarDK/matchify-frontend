const CLAUDE_API = "https://api.anthropic.com/v1/messages";

export async function askClaude(prompt, maxTokens = 300) {
  const response = await fetch(CLAUDE_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) throw new Error("Claude API error");
  const data = await response.json();
  return data.content?.[0]?.text || "";
}
