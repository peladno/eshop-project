import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';

export function SearchBar({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const { keyword: urlKeyword } = useParams<{ keyword?: string }>();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [value, setValue] = useState(urlKeyword ?? '');

  useEffect(() => {
    setValue(urlKeyword ?? '');
  }, [urlKeyword]);

  // Global "/" shortcut focuses only the currently visible SearchBar instance
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/') return;
      const input = inputRef.current;
      if (!input || input.offsetParent === null) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      input.focus();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (trimmed) {
      navigate(`/search/products/${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/');
    }
  };

  const handleClear = () => {
    setValue('');
    if (urlKeyword) {
      navigate('/');
    }
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative flex w-full items-center ${className}`}
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search instruments & goods..."
        aria-label="Search catalog"
        className="h-9 w-full rounded-md border border-hairline bg-subtle/60 pr-14 pl-9 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:bg-surface focus:outline-none"
      />
      <button type="submit" tabIndex={-1} className="sr-only">
        Search
      </button>
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2 rounded p-1 text-muted hover:bg-subtle hover:text-ink cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 hidden h-5 items-center rounded border border-hairline bg-surface px-1.5 font-sans text-[11px] text-muted sm:inline-flex"
        >
          /
        </kbd>
      )}
    </form>
  );
}

export default SearchBar;
