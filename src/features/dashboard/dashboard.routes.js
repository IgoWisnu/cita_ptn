import { Router } from 'express';
import { getDashboardData } from './dashboard.controller.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

// Apply auth protection to dashboard
router.get('/', requireAuth, getDashboardData);

export default router;
