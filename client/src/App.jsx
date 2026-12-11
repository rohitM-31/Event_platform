import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import CreateEvent from './pages/dashboard/CreateEvent';
import Dashboard from './pages/dashboard/Dashboard';
import EventsList from './pages/dashboard/EventsList';
import EventManage from './pages/event-manage/EventManage';
import EventPreview from './pages/event-manage/EventPreview';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import PublicEvent from './pages/public/PublicEvent';
import Ticket from './pages/public/Ticket';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/event/:slug" element={<PublicEvent />} />
      <Route path="/registration/:registrationId" element={<Ticket />} />

      {/* Organization area */}
      <Route element={<ProtectedRoute role="org" />}>
        <Route path="/dashboard/events/:id/preview" element={<EventPreview />} />
        <Route element={<AppLayout variant="org" />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/events" element={<EventsList />} />
          <Route path="/dashboard/events/new" element={<CreateEvent />} />
          <Route path="/dashboard/events/:id" element={<Navigate to="overview" replace />} />
          <Route path="/dashboard/events/:id/:tab" element={<EventManage />} />
        </Route>
      </Route>

      {/* Platform admin */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AppLayout variant="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
