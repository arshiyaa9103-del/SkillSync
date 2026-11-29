import express from 'express';
import { authController } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authController.login);
router.post('/signup', authController.signup);

// Private profile endpoints - strictly protected to prevent ID enumeration
router.get('/me', protect, authController.getMe);
router.get('/me/:id', protect, authController.getMe);
router.put('/me', protect, authController.updateProfile);
router.put('/me/:id', protect, authController.updateProfile);

export default router;
