import mongoose from 'mongoose'
import Conversation from '../models/Conversation.js'

const memory = new Map()
const mongoConnected = () => mongoose.connection.readyState === 1

export async function readHistory(sessionId) {
  if (mongoConnected()) {
    const conversation = await Conversation.findOne({ sessionId }).lean()
    return conversation?.messages || []
  }
  return memory.get(sessionId) || []
}

export async function appendMessages(sessionId, items) {
  if (mongoConnected()) {
    await Conversation.findOneAndUpdate(
      { sessionId },
      { $push: { messages: { $each: items, $slice: -200 } } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    return
  }
  memory.set(sessionId, [...(memory.get(sessionId) || []), ...items].slice(-200))
}

export async function deleteHistory(sessionId) {
  if (mongoConnected()) await Conversation.deleteOne({ sessionId })
  memory.delete(sessionId)
}
