import { Router } from 'express';
import { getMe, updateProfile, login, logout } from './auth.controller.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

// Apply auth middleware to all auth routes
router.use(requireAuth);

router.get('/me', getMe);
router.put('/profile', updateProfile);
router.post('/login', login);
router.post('/logout', logout);

export default router;

