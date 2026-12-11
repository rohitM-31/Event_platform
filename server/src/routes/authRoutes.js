import { Router } from 'express';
import { login, me, signup } from '../controllers/authController.js';
import { requireOrg } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.post('/signup', authLimiter, uploadImage.single('logo'), signup);
router.post('/login', authLimiter, login);
router.get('/me', requireOrg, me);

export default router;
