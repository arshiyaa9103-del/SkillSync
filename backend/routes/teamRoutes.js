import express from 'express';
import { teamController } from '../controllers/teamController.js';

const router = express.Router();

router.get('/', teamController.getAllTeams);
router.post('/', teamController.createTeam);
router.get('/invitations', teamController.getInvitations);
router.get('/:id', teamController.getTeamById);
router.post('/:id/invite', teamController.inviteMember);
router.post('/:id/members/:stuId/respond', teamController.respondInvitation);

export default router;
