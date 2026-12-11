import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { publicApi } from '../../api';
import { LandingPage } from '../../components/landing/LandingPage';
import { Alert } from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/Spinner';
import { useAsync } from '../../hooks/useAsync';
import NotFound from '../NotFound';

/** /event/:slug - the public landing page anyone can open without logging in. */
export default function PublicEvent() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => publicApi.getEvent(slug), [slug]);

  useEffect(() => {
    if (data?.event) document.title = `${data.event.title} | Eventify`;
  }, [data]);

  if (loading) return <PageLoader label="Loading event..." />;
  if (error === 'Event not found.') {
    return <NotFound title="Event not found" message="This event doesn't exist or isn't published yet." />;
  }
  if (error) {
    return (
      <div className="center-page">
        <Alert onRetry={reload}>{error}</Alert>
      </div>
    );
  }

  return <LandingPage event={data.event} onRegistered={(registrationId) => navigate(`/registration/${registrationId}`)} />;
}
