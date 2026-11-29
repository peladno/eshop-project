import { Link } from 'react-router-dom';
import Button from '../../Shared/Button';

export function Error404() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="font-display text-5xl font-bold text-ink tabular-nums">
        404
      </p>
      <h1 className="mt-3 font-display text-xl font-semibold text-ink">
        Page not found
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        The address you requested does not match an active catalog page. Return
        to the storefront to browse available items.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary">Back to catalog</Button>
      </Link>
    </main>
  );
}

export default Error404;
