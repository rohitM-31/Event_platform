import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/login', authLimiter, admin.adminLogin);

router.use(requireAdmin);
router.get('/me', admin.adminMe);
router.get('/stats', admin.getPlatformStats);
router.get('/organizations', admin.listOrganizations);
router.patch('/organizations/:id/status', admin.setOrganizationStatus);
router.get('/events', admin.listAllEvents);
router.patch('/events/:id/takedown', admin.setEventTakedown);

export default router;
