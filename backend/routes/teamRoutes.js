import express from 'express';
import { teamController } from '../controllers/teamController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, teamController.getAllTeams);
router.post('/', optionalAuth, teamController.createTeam);
router.get('/invitations', optionalAuth, teamController.getInvitations);
router.get('/:id', optionalAuth, teamController.getTeamById);
router.post('/:id/invite', optionalAuth, teamController.inviteMember);
router.post('/:id/members/:stuId/respond', optionalAuth, teamController.respondInvitation);

export default router;
