import express from 'express';
import { chatController } from '../controllers/chatController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:teamId', optionalAuth, chatController.getMessages);
router.post('/:teamId', optionalAuth, chatController.sendMessage);

export default router;
