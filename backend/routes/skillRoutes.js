import express from 'express';
import { skillController } from '../controllers/skillController.js';

const router = express.Router();

router.get('/', skillController.getAllSkills);

export default router;
