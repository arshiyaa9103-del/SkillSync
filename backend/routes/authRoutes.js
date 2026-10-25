import express from 'express';
import { authController } from '../controllers/authController.js';

const router = express.Router();

router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.get('/me/:id', authController.getMe);
router.put('/me/:id', authController.updateProfile);

export default router;
