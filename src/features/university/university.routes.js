import { Router } from 'express';
import { getAllUniversities, getUniversityStudyPrograms, updateUserTargets } from './university.controller.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

// Public routes for browsing universities
router.get('/', getAllUniversities);
router.get('/:universityId/study-programs', getUniversityStudyPrograms);

// Protected route to update target choices
router.post('/targets', requireAuth, updateUserTargets);

export default router;
