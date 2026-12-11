import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import { uploadFile } from '../controllers/uploadController.js';
import { requireOrg } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import eventRoutes from './eventRoutes.js';
import publicRoutes from './publicRoutes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.use('/auth', authRoutes);
router.get('/dashboard', requireOrg, getDashboard);
router.post('/uploads', requireOrg, uploadImage.single('file'), uploadFile);
router.use('/events', eventRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);

export default router;
