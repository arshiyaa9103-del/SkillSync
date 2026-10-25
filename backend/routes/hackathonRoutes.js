import express from 'express';
import { hackathonController } from '../controllers/hackathonController.js';

const router = express.Router();

router.get('/', hackathonController.getAllHackathons);
router.post('/', hackathonController.createHackathon);
router.get('/saved', hackathonController.getSavedHackathons);
router.get('/:id', hackathonController.getHackathonById);
router.post('/:hackathonId/save', hackathonController.toggleSaveHackathon);

export default router;
