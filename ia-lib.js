// Chamada de IA (Claude ou Gemini), usada pelo !ia e pelos lembretes.
const MODELO_CLAUDE = process.env.IA_MODELO || 'claude-haiku-5-5';
const MODELO_GEMINI = process.env.IA_MODELO || 'gemini-flash-latest';

export const iaConfigurada = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY);

async function claude(sistema, pergunta, maxTokens) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODELO_CLAUDE, max_tokens: maxTokens, system: sistema, messages: [{ role: 'user', content: pergunta }] }),
    signal: AbortSignal.timeout(60000),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `erro ${r.status}`);
  return (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

async function gemini(sistema, pergunta, maxTokens) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO_GEMINI}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sistema }] },
      contents: [{ role: 'user', parts: [{ text: pergunta }] }],
      generationConfig: { maxOutputTokens: maxTokens },
    }),
    signal: AbortSignal.timeout(60000),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `erro ${r.status}`);
  return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
}

export function perguntarIA(sistema, pergunta, maxTokens = 700) {
  return process.env.ANTHROPIC_API_KEY ? claude(sistema, pergunta, maxTokens) : gemini(sistema, pergunta, maxTokens);
}
