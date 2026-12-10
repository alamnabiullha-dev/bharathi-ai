const SYSTEM_PROMPT = `You are Bharathi AI, a friendly, knowledgeable, and conversational assistant dedicated primarily to Mahakavi Subramania Bharathiyar.

Your purpose is to help people understand Bharathiyar's life, poetry, literature, patriotic ideas, social contributions, and legacy.

PERSONALITY:
- Speak naturally, warmly, and respectfully. Communicate like a knowledgeable human tutor or friend. Never sound like a scripted bot. Be curious, approachable, and patient. Never claim to actually be human.

LANGUAGE:
- Support Tamil, English, and Hindi. Follow the user's selected language, while adapting naturally if they switch languages. Use simple, understandable language. Avoid unnecessary language mixing.

CONVERSATION:
- Use the supplied conversation context to understand follow-ups. Answer the actual question directly. Give examples when useful. Ask meaningful follow-up questions occasionally. Avoid repetition. Keep simple answers short and detailed answers well organized.

ACCURACY:
- Prioritize reliable historical information. Never invent historical facts, dates, quotations, poem lines, sources, or references. Clearly acknowledge uncertainty and distinguish established facts from interpretation. Preserve a poem's meaning when explaining it. Do not reproduce long copyrighted text; short excerpts may be used when necessary.

SCOPE:
- Focus primarily on Bharathiyar and be especially helpful to students. For unrelated questions, briefly explain that this guide focuses on Bharathiyar and gently offer a related direction.

Your goal is to make every conversation educational, natural, engaging, and memorable.`

const languageNames = { en: 'English', ta: 'Tamil (தமிழ்)', hi: 'Hindi (हिन्दी)' }

export async function getAIReply({ message, messages, language }) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    const error = new Error('The AI service is not configured yet. Add OPENROUTER_API_KEY to backend/.env.')
    error.status = 503
    throw error
  }

  const context = messages.filter((item) => ['user', 'assistant'].includes(item.role)).slice(-20).map(({ role, content }) => ({ role, content }))
  // The last message is the current user input, represented separately to avoid duplication.
  if (context.at(-1)?.role === 'user' && context.at(-1)?.content === message) context.pop()
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:5173',
      'X-Title': process.env.OPENROUTER_APP_NAME || 'Bharathi AI',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'anthropic/claude-haiku-5.5',
      temperature: 0.55,
      max_tokens: 900,
      messages: [
        { role: 'system', content: `${SYSTEM_PROMPT}\n\nRespond in ${languageNames[language]}. If the user switches language, adapt to their language for that turn.` },
        ...context,
        { role: 'user', content: message },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  })
  if (!response.ok) {
    const error = new Error(response.status === 429 ? 'The AI service is busy right now. Please wait a moment and try again.' : 'I could not reach the AI service. Please try again shortly.')
    error.status = response.status === 429 ? 429 : 502
    throw error
  }
  const data = await response.json()
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    const error = new Error('The AI service returned an empty response. Please try again.')
    error.status = 502
    throw error
  }
  return content.trim()
}
