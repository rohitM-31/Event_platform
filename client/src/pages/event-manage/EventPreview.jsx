import { Link, useParams } from 'react-router-dom';
import { eventApi } from '../../api';
import { LandingPage } from '../../components/landing/LandingPage';
import { Alert } from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { toPreviewEvent } from '../../utils/eventPreview';

/** Full-page preview of the saved landing page, visible only to the owner (works for drafts too). */
export default function EventPreview() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => eventApi.get(id), [id]);

  if (loading) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;

  return (
    <>
      <div className="preview-bar">
        <span>
          <strong>Preview</strong> · This is how visitors will see your page{data.event.status !== 'published' && ' once published'}.
        </span>
        <Link to={`/dashboard/events/${id}/landing`} className="btn btn--small btn--secondary">
          Back to editor
        </Link>
      </div>
      <LandingPage event={toPreviewEvent(data.event, user)} preview />
    </>
  );
}
