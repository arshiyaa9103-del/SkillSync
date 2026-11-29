import express from 'express';
import { teamController } from '../controllers/teamController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public / Semi-public read endpoints
router.get('/', optionalAuth, teamController.getAllTeams);
router.get('/:id', optionalAuth, teamController.getTeamById);

// Strictly protected endpoints
router.get('/invitations', protect, teamController.getInvitations);
router.post('/', protect, teamController.createTeam);
router.post('/:id/invite', protect, teamController.inviteMember);
router.post('/:id/members/:stuId/respond', protect, teamController.respondInvitation);

export default router;
