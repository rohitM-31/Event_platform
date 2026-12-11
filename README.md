# Eventify: Event Management & Registration Platform

A full-stack MERN app where organizations sign up, create events, build a public landing page without code, design a custom registration form, set ticket categories, and manage participants from a dashboard. All registrations are free.

**Live demo:** _add your deployment link here_ · **Demo video:** _add your Loom / YouTube link here_

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | **React 19 + Vite**, React Router | Component-based UI; the same `LandingPage` component renders the live builder preview, the full preview and the public page, so what you see in the builder is what visitors get. Vite gives a fast dev server and a simple build. |
| Styling | **Plain CSS** (one organized stylesheet) | No extra build tooling to learn or explain. The landing page theme uses CSS variables, and its responsive rules use **container queries**, so the mobile preview inside the builder is accurate. |
| Backend | **Node.js + Express 5** | Small and well known. Express 5 forwards errors from `async` handlers to the error middleware, so there is no try/catch boilerplate in controllers. |
| Database | **MongoDB + Mongoose** | An event's landing page sections, form fields and ticket categories have different shapes per event. A document database stores them naturally as embedded arrays and lets us read an event in one query. Registrations are stored in their own collection because they grow without limit. |
| Auth | **JWT** (Bearer token) + **bcrypt** | Stateless, easy to use from a SPA. Passwords are hashed with bcrypt (10 rounds). |
| Uploads | **Multer**, local disk (`server/uploads`) | Simplest option that works offline. Only images up to 3 MB, saved under random file names. |
| Extras | `qrcode`, `helmet`, `express-rate-limit` | QR tickets, secure HTTP headers, brute-force protection on login and public forms. |

## Folder structure

```
.
├── client/                      React app (Vite)
│   └── src/
│       ├── api/                 axios instance + one function per API endpoint
│       ├── components/
│       │   ├── builder/         SortableList (drag & drop), ItemListEditor, PreviewPane
│       │   ├── event/           EventCard, EventDetailsFields (shared by wizard + Details tab)
│       │   ├── landing/         LandingPage, LandingSections, RegistrationForm, DynamicField
│       │   ├── layout/          AppLayout (sidebar), AuthLayout, ProtectedRoute
│       │   └── ui/              Alert, Field, ImageUpload, Modal, Spinner, StatCard, ...
│       ├── context/             AuthContext (logged-in account)
│       ├── hooks/               useAsync (loading/error/data), useDragSort
│       ├── pages/
│       │   ├── auth/            Login, Signup
│       │   ├── dashboard/       Dashboard, EventsList, CreateEvent (step-by-step wizard)
│       │   ├── event-manage/    EventManage + tabs: Overview, Details, Landing, Form, Tickets, Participants
│       │   ├── public/          PublicEvent (/event/:slug), Ticket (confirmation + QR)
│       │   └── admin/           AdminLogin, AdminDashboard
│       ├── styles/index.css
│       └── utils/               constants, formatting, client-side validation
└── server/                      Express API
    ├── src/
    │   ├── config/              env loading, MongoDB connection
    │   ├── models/              Organization, Admin, Event, Registration (+ password plugin)
    │   ├── middleware/          auth (requireOrg / requireAdmin), upload, rate limit, error handler
    │   ├── validators/          request validation + whitelisting for every write endpoint
    │   ├── services/            eventService: ownership check, atomic seat reservation, public shape
    │   ├── controllers/         one file per area (auth, events, registrations, public, admin, ...)
    │   ├── routes/              one router per area, mounted in routes/index.js
    │   ├── utils/               slug, CSV, email, dates, registration state, defaults
    │   ├── app.js               Express app
    │   ├── server.js            entry point
    │   └── seed.js              demo data + admin account
    └── tests/                   unit tests (node:test)
```

## Run it locally

**Requirements:** Node.js 20+ and MongoDB (local install, Docker, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. Install dependencies for server and client
npm run install:all

# 2. Configure the server
cp server/.env.example server/.env
#    then edit server/.env: set MONGO_URI and a long random JWT_SECRET

# 3. Create the admin account and demo data (safe to re-run)
npm run seed

# 4. Start the API (http://localhost:5000) and the React app (http://localhost:5173) in two terminals
npm run dev:server
npm run dev:client
```

Open http://localhost:5173. In development Vite forwards `/api` and `/uploads` to the API, so no CORS setup is needed.

Run the tests with `npm test`.

### Environment variables

See [server/.env.example](server/.env.example) and [client/.env.example](client/.env.example). Only `MONGO_URI` and `JWT_SECRET` are required.

### Deployment (one service)

In production the Express server also serves the built React app, so one free Render / Railway web service is enough:

- Build command: `npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `MONGO_URI` (Atlas), `JWT_SECRET`, `CLIENT_URL=https://your-app.onrender.com`

Note: free hosts usually have temporary disks, so uploaded images may disappear on redeploy (see Known issues).

## Test credentials

Created by `npm run seed`:

| Account | Email | Password | Login page |
| --- | --- | --- | --- |
| Organization | `demo@techclub.dev` | `Demo@12345` | `/login` |
| Platform admin | `admin@eventify.dev` | `Admin@12345` | `/admin/login` |

The seed also creates a published demo event at `/event/techfest-<next year>` with ticket categories, a custom form and a few registrations.

## Database schema

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : creates
    EVENT ||--o{ REGISTRATION : receives
    ORGANIZATION ||--o{ REGISTRATION : "owns (denormalized)"

    ORGANIZATION {
        ObjectId _id
        string name
        string email UK
        string phone
        string password "bcrypt hash, never returned"
        string logo
        string description
        bool isActive "admin can deactivate"
    }
    ADMIN {
        ObjectId _id
        string email UK
        string password "bcrypt hash"
    }
    EVENT {
        ObjectId _id
        ObjectId organization FK
        string title
        string slug UK "public URL"
        string date "YYYY-MM-DD"
        string startTime
        string endTime
        string mode "offline | online"
        string venue
        string status "draft | published | cancelled"
        bool registrationsClosed
        date registrationStart
        date registrationEnd
        int maxRegistrations
        int registeredCount
        array ticketCategories "embedded: name, quantity, sold"
        array formFields "embedded: label, type, required, options, rules"
        object landing "embedded: template, theme, highlights, sections[]"
        bool takenDown "admin moderation"
        array reports
    }
    REGISTRATION {
        ObjectId _id
        string registrationId UK "REG-XXXXXXXXXX"
        ObjectId event FK
        ObjectId organization FK
        object ticketCategory "id + name snapshot"
        string name
        string email "unique per event"
        string phone
        array answers "fieldId, label snapshot, type, value"
    }
```

Design notes:

- **Embedded vs referenced.** Ticket categories, form fields and landing sections are embedded in the event: they are small, belong to one event, and are always loaded with it. Registrations are a separate collection with indexes on `{event, createdAt}`, `{organization, createdAt}` and a unique `{event, email}`.
- **Answers keep a label snapshot**, so old registrations still make sense after the organizer edits or removes a form field.
- **No overselling.** Seats are taken with one atomic `updateOne` that only matches while both the event and the chosen category still have room (`services/eventService.js → reserveSeat`). If saving the registration then fails, the seat is released. The smoke test sends 5 parallel registrations for 2 seats and exactly 2 succeed.

## API overview

All routes are under `/api`. 🔒 = organization token required, 🛡 = admin token required.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/signup` · `/auth/login` | Organization sign-up (multipart, with logo) and login |
| GET | `/dashboard` 🔒 | Stats, upcoming/past events, recent registrations |
| POST | `/uploads` 🔒 | Upload an image, returns `{ url }` |
| GET/POST | `/events` 🔒 | List / create events |
| GET/PUT/DELETE | `/events/:id` 🔒 | Read / update details / delete |
| PUT | `/events/:id/landing` · `/form` · `/tickets` 🔒 | Save landing page, registration form, tickets & capacity |
| PATCH | `/events/:id/status` 🔒 | `publish`, `unpublish`, `close`, `reopen`, `cancel` |
| GET | `/events/:id/stats` 🔒 | Per-category counts, seats left, registrations per day |
| GET | `/events/:id/registrations[/export \| /:registrationId]` 🔒 | List with search & filters, CSV export, one participant |
| GET | `/public/events/:slug` | Public event page data |
| POST | `/public/events/:slug/register` · `/report` | Register / report an event |
| GET | `/public/registrations/:registrationId` | Ticket with QR code |
| POST | `/admin/login` | Admin login |
| GET/PATCH | `/admin/stats` · `/admin/organizations[/:id/status]` · `/admin/events[/:id/takedown]` 🛡 | Platform overview and moderation |

**Access control:** every `/events/:id...` handler loads the event with `findOwnedEvent(req.org._id, id)`, which filters by the logged-in organization. Another organization's event returns 404, the same as an event that doesn't exist.

## Features

### Completed (core)

1. **Organization auth:** sign-up with logo upload, login/logout, JWT, bcrypt, server-side per-organization access control.
2. **Dashboard:** total, active and registration counts, upcoming and past events, recent registrations, quick "Create event" action.
3. **Event creation:** a 4-step wizard (Basics → Date & Place → Organizer → Media) with banner, logo, gallery images and a promo video link.
4. **Landing page builder:** template choice, colors and font, heading, subheading and highlights, banner and image uploads, sections (About, Schedule, Speakers/Guests, Sponsors, Venue, FAQs, Contact, Gallery). Sections can be added, removed, hidden and reordered with up/down buttons or drag-and-drop. Live preview with a desktop/mobile toggle, plus a full-screen preview.
5. **Form builder:** add/remove/reorder fields, required or optional, 9 field types (short text, long text, email, phone, number, dropdown, radio, checkbox, date), custom options, quick-add presets. Validation of required fields and email/phone format on both client and server.
6. **Tickets & capacity:** multiple categories with quantities, an event-wide limit, registration start and end dates, seats left shown publicly. Registrations stop automatically when seats run out or the end date passes.
7. **Publishing:** readable unique URL (`/event/techfest-2027`, editable), plus publish, unpublish, close/reopen registrations and cancel.
8. **Participant registration:** all answers saved, unique registration ID, ticket category stored, confirmation page with the ticket.
9. **Event management:** stats per category, seats remaining, participant list with search (name/email/phone/ID), filters (category, date range), pagination, participant detail view, CSV export. Edit details, landing page, form and tickets; delete or cancel the event.
10. **UI/UX:** responsive on mobile, tablet and desktop, with loading, empty and error states and inline field errors.

### Bonus completed

- **Admin panel:** separate login, platform stats, all organizations (activate/deactivate), all events, reported events, take down/restore.
- **QR code tickets:** shown on the confirmation page, downloadable as an image or printable as PDF.
- **Drag-and-drop** reordering for sections and form fields (HTML5 drag events, no library).
- **Two templates:** Classic and Modern.
- **Registrations-over-time chart** (last 14 days).
- **Custom validation rules:** min/max length for text, min/max value for numbers.
- **Multiple event images** and a **promo video** (YouTube/Vimeo embedded).
- **"Report this event"** link on public pages, feeding the admin moderation list.
- **Tests:** unit tests for validation, registration state, slugs and CSV (`npm test`).

### Skipped

- **Confirmation email:** removed to keep the app simple and free of SMTP setup. Participants get a confirmation page with their ticket and QR code instead.
- **File-upload form field** (bonus): it needs multipart public registrations and private file storage. Left out to keep registration simple and safe.
- Password reset and email verification for organizations.
- Editing an organization's profile after sign-up.

### Known issues / limitations

- Uploaded images are stored on the server's local disk. On free hosts with temporary disks they can be lost on redeploy. Cloudinary or S3 would fix this; uploads go through one middleware, so it is a contained change.
- The registrations-per-day chart groups by UTC day.
- The JWT is kept in `localStorage` (simple for a SPA). An httpOnly cookie would be more resistant to XSS. React escapes all organizer-written text, and links/images are restricted to `http(s)` URLs on the server.
- A deactivated organization's existing token gets `403` responses, but the UI doesn't log it out automatically.

## Assumptions

- **One account per organization** (no team members or roles inside an organization).
- **Event date and times are in the organizer's local time** and stored as plain strings (`YYYY-MM-DD`, `HH:mm`), so they never shift between time zones. "Upcoming" means the event date is today or later.
- If no registration end date is set, **registrations close when the event day is over**.
- **One registration per email per event.**
- **Full Name and Email are always collected** (they can't be removed from the form) because we need them for the participant list and to identify each registration. Phone is a default field but can be removed.
- The **event-wide maximum and the per-category quantities both apply**: a category can't sell more than its quantity, and the whole event can't exceed its maximum.
- A ticket category that already has registrations can't be deleted, and its quantity can't go below the seats already booked.
- For **online events**, the meeting link isn't shown on the public page. It's shown only on the participant's ticket page after registering.
- **Cancelled events stay visible** (with a "cancelled" banner) so registered people see the change. Drafts and taken-down events return 404.
- The ticket page (`/registration/:id`) is reachable by anyone with the registration ID (an unguessable random ID). It shows only the name, ticket type and event info, not the other answers.
