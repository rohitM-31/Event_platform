import { Router } from 'express';
import * as events from '../controllers/eventController.js';
import * as registrations from '../controllers/registrationController.js';
import { requireOrg } from '../middleware/auth.js';

// Every route here needs a logged-in organization, and every controller
// loads the event with findOwnedEvent(req.org._id, id), so orgs only see their own data.
const router = Router();
router.use(requireOrg);

router.get('/', events.listEvents);
router.post('/', events.createEvent);
router.get('/:id', events.getEvent);
router.put('/:id', events.updateEventDetails);
router.delete('/:id', events.deleteEvent);

router.put('/:id/landing', events.updateLanding);
router.put('/:id/form', events.updateForm);
router.put('/:id/tickets', events.updateTickets);
router.patch('/:id/status', events.updateStatus);

router.get('/:id/stats', registrations.getEventStats);
router.get('/:id/registrations', registrations.listRegistrations);
router.get('/:id/registrations/export', registrations.exportRegistrations);
router.get('/:id/registrations/:registrationId', registrations.getRegistration);

export default router;
