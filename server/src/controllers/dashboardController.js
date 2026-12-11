import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { todayString } from '../utils/dates.js';

const EVENT_SUMMARY = 'title slug date startTime endTime mode venue status registeredCount maxRegistrations banner';

// GET /api/dashboard  - overview for the logged-in organization
export async function getDashboard(req, res) {
  const organization = req.org._id;
  const today = todayString();

  const [totalEvents, activeEvents, totalRegistrations, upcomingEvents, pastEvents, recentRegistrations] =
    await Promise.all([
      Event.countDocuments({ organization }),
      Event.countDocuments({ organization, status: 'published', takenDown: false, date: { $gte: today } }),
      Registration.countDocuments({ organization }),
      Event.find({ organization, date: { $gte: today } }).sort({ date: 1, startTime: 1 }).limit(6).select(EVENT_SUMMARY),
      Event.find({ organization, date: { $lt: today } }).sort({ date: -1 }).limit(6).select(EVENT_SUMMARY),
      Registration.find({ organization })
        .sort({ createdAt: -1 })
        .limit(8)
        .select('registrationId name email ticketCategory createdAt event')
        .populate('event', 'title'),
    ]);

  res.json({
    stats: { totalEvents, activeEvents, totalRegistrations },
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  });
}
