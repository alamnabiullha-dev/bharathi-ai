const allowedLanguages = new Set(['en', 'ta', 'hi'])
const validSessionId = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(value)

export function validateChat(req, res, next) {
  const { sessionId, message, language, messages } = req.body || {}
  if (!validSessionId(sessionId)) return res.status(400).json({ error: 'A valid sessionId is required.' })
  if (typeof message !== 'string' || !message.trim() || message.length > 4000) return res.status(400).json({ error: 'Message must contain 1–4000 characters.' })
  if (!allowedLanguages.has(language)) return res.status(400).json({ error: 'Language must be en, ta, or hi.' })
  if (!Array.isArray(messages) || messages.length > 20) return res.status(400).json({ error: 'Conversation context must contain at most 20 messages.' })
  for (const item of messages) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string' || item.content.length > 12000) {
      return res.status(400).json({ error: 'Conversation context contains an invalid message.' })
    }
  }
  req.validatedChat = { sessionId, message: message.trim(), language, messages }
  next()
}

export { validSessionId }
