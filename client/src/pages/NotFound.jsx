import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotFound({ title = 'Page not found', message = "The page you're looking for doesn't exist." }) {
  return (
    <div className="center-page">
      <EmptyState
        icon="🔍"
        title={title}
        message={message}
        action={
          <Link to="/" className="btn btn--primary">
            Go home
          </Link>
        }
      />
    </div>
  );
}
