import express from 'express';
import { hackathonController } from '../controllers/hackathonController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, hackathonController.getAllHackathons);
router.post('/', optionalAuth, hackathonController.createHackathon);
router.get('/saved', optionalAuth, hackathonController.getSavedHackathons);
router.get('/:id', optionalAuth, hackathonController.getHackathonById);
router.post('/:hackathonId/save', optionalAuth, hackathonController.toggleSaveHackathon);

export default router;
