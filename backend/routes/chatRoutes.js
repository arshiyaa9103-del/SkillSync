import express from 'express';
import { chatController } from '../controllers/chatController.js';

const router = express.Router();

router.get('/:teamId', chatController.getMessages);
router.post('/:teamId', chatController.sendMessage);

export default router;
