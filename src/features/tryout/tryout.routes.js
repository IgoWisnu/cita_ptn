import { Router } from 'express';
import {
  listTryouts,
  startSubtestSession,
  getSubtestQuestions,
  submitAnswer,
  submitSubtestSession,
  getSessionReview
} from './tryout.controller.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

// All tryout routes require authentication
router.use(requireAuth);

router.get('/', listTryouts);
router.post('/subtests/:subtestId/start', startSubtestSession);
router.get('/subtests/:subtestId/questions', getSubtestQuestions);
router.post('/sessions/:sessionId/answers', submitAnswer);
router.post('/sessions/:sessionId/submit', submitSubtestSession);
router.get('/sessions/:sessionId/review', getSessionReview);

export default router;
