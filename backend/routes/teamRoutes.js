import express from 'express';
import { teamController } from '../controllers/teamController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Specific routes MUST be declared before parameterized routes (/:id)
router.get('/', optionalAuth, teamController.getAllTeams);
router.get('/invitations', protect, teamController.getInvitations);
router.get('/:id', optionalAuth, teamController.getTeamById);

// Strictly protected write endpoints
router.post('/', protect, teamController.createTeam);
router.post('/:id/invite', protect, teamController.inviteMember);
router.post('/:id/members/:stuId/respond', protect, teamController.respondInvitation);

export default router;
