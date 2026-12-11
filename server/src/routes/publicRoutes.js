import { Router } from 'express';
import { getPublicEvent, getTicket, registerForEvent, reportEvent } from '../controllers/publicController.js';
import { publicFormLimiter } from '../middleware/rateLimit.js';

// No login needed: anyone with the link can view an event and register.
const router = Router();

router.get('/events/:slug', getPublicEvent);
router.post('/events/:slug/register', publicFormLimiter, registerForEvent);
router.post('/events/:slug/report', publicFormLimiter, reportEvent);
router.get('/registrations/:registrationId', getTicket);

export default router;
