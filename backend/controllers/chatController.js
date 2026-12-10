import { randomUUID } from 'node:crypto'
import { appendMessages, deleteHistory, readHistory } from '../services/historyStore.js'
import { getAIReply } from '../services/aiService.js'
import { validSessionId } from '../middleware/validateChat.js'

export async function postChat(req, res, next) {
  try {
    const { sessionId, message, messages, language } = req.validatedChat
    const reply = await getAIReply({ message, messages, language })
    const createdAt = new Date()
    const userRecord = { role: 'user', content: message, createdAt }
    const assistantRecord = { role: 'assistant', content: reply, createdAt }
    await appendMessages(sessionId, [userRecord, assistantRecord])
    res.json({ message: { id: randomUUID(), ...assistantRecord } })
  } catch (error) { next(error) }
}

export async function getChatHistory(req, res, next) {
  try {
    const { sessionId } = req.query
    if (!validSessionId(sessionId)) return res.status(400).json({ error: 'A valid sessionId is required.' })
    const history = await readHistory(sessionId)
    res.json({ messages: history.map((item) => ({ id: item._id?.toString() || randomUUID(), role: item.role, content: item.content, createdAt: item.createdAt })) })
  } catch (error) { next(error) }
}

export async function clearChatHistory(req, res, next) {
  try {
    const { sessionId } = req.body || {}
    if (!validSessionId(sessionId)) return res.status(400).json({ error: 'A valid sessionId is required.' })
    await deleteHistory(sessionId)
    res.status(200).json({ ok: true })
  } catch (error) { next(error) }
}
