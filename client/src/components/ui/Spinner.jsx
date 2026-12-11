export function Spinner({ small = false }) {
  return <span className={`spinner ${small ? 'spinner--small' : ''}`} role="status" aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="page-loader">
      <Spinner />
      <p>{label}</p>
    </div>
  );
}
