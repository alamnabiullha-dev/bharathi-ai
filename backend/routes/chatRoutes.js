import { Router } from 'express'
import { clearChatHistory, getChatHistory, postChat } from '../controllers/chatController.js'
import { validateChat } from '../middleware/validateChat.js'

const router = Router()
router.post('/', validateChat, postChat)
router.get('/history', getChatHistory)
router.delete('/history', clearChatHistory)
export default router
