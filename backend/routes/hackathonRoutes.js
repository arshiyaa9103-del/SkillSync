import express from 'express';
import { hackathonController } from '../controllers/hackathonController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public / Semi-public browsing endpoints
router.get('/', optionalAuth, hackathonController.getAllHackathons);
router.get('/saved', protect, hackathonController.getSavedHackathons);
router.get('/:id', optionalAuth, hackathonController.getHackathonById);

// Protected write actions
router.post('/', protect, hackathonController.createHackathon);
router.post('/:hackathonId/save', protect, hackathonController.toggleSaveHackathon);

export default router;
