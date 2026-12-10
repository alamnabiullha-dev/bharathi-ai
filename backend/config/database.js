import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    console.info('MONGODB_URI is not set; chat history will use in-memory storage.')
    return false
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  console.info('Connected to MongoDB.')
  return true
}
