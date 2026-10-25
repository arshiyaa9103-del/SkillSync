import express from 'express';
import { studentController } from '../controllers/studentController.js';

const router = express.Router();

router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);

export default router;
