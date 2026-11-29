import { Link } from 'react-router-dom';
import BrandLogo from '../../Shared/BrandLogo';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-hairline bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-col gap-2">
          <BrandLogo />
          <p className="max-w-sm text-xs text-muted">
            Everyday instruments, home objects, and personal technology selected
            for utility and longevity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <Link
            to="/"
            className="text-muted transition-colors hover:text-ink"
          >
            Catalog
          </Link>
          <Link
            to="/cart"
            className="text-muted transition-colors hover:text-ink"
          >
            Shopping bag
          </Link>
          <a
            href="https://github.com/peladno"
            target="_blank"
            rel="noreferrer"
            className="text-muted transition-colors hover:text-ink"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/javier-perez-u/"
            target="_blank"
            rel="noreferrer"
            className="text-muted transition-colors hover:text-ink"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
