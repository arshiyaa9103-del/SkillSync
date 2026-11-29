import express from 'express';
import { chatController } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Team chat is strictly restricted to authenticated team members
router.get('/:teamId', protect, chatController.getMessages);
router.post('/:teamId', protect, chatController.sendMessage);

export default router;
