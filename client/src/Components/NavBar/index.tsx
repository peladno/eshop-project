import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import BrandLogo from '../../Shared/BrandLogo';
import CartWidget from '../CartWidget';
import SearchBar from '../SearchBar';
import { useAuthStore } from '../../Store/useAuthStore';
import { useCartStore } from '../../Store/useCartStore';
import { useThemeStore } from '../../Store/useThemeStore';
import { useNotificationStore } from '../../Store/useNotificationStore';

export function NavBar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const resetCart = useCartStore((state) => state.resetCart);

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    resetCart();
    notifySuccess('Signed out');
    navigate('/');
  };

  const isAuthenticated = Boolean(token);
  const isAdmin = role === 'admin';
  const initials = (user?.name || user?.username || 'U')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <BrandLogo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
            <Link
              to="/"
              className="text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              Catalog
            </Link>
            {isAdmin ? (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                Inventory
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="hidden max-w-md flex-1 md:block">
          <SearchBar />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <CartWidget />

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-hairline bg-surface px-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
              >
                {user?.photo ? (
                  <img
                    src={user.photo}
                    alt={user.username}
                    className="h-5 w-5 rounded-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        'none';
                    }}
                  />
                ) : (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-subtle text-[11px] font-semibold text-ink">
                    {initials}
                  </span>
                )}
                <span className="hidden max-w-28 truncate sm:inline">
                  {user?.username ?? 'Account'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {userMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-md border border-hairline bg-surface py-1.5 shadow-sm"
                >
                  <div className="border-b border-hairline px-3.5 py-2">
                    <p className="truncate text-xs font-medium text-ink">
                      {user?.name || user?.username}
                    </p>
                    {user?.email ? (
                      <p className="truncate text-xs text-muted">
                        {user.email}
                      </p>
                    ) : null}
                  </div>

                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink hover:bg-subtle"
                  >
                    <UserIcon className="h-4 w-4 text-muted" />
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink hover:bg-subtle"
                  >
                    <Package className="h-4 w-4 text-muted" />
                    Orders
                  </Link>
                  <Link
                    to="/chat"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink hover:bg-subtle"
                  >
                    <MessageSquare className="h-4 w-4 text-muted" />
                    Support chat
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <ShieldCheck className="h-4 w-4 text-accent" />
                      Inventory admin
                    </Link>
                  ) : null}

                  <div className="my-1 border-t border-hairline" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-danger hover:bg-subtle cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-ink md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile search & drawer */}
      <div className="border-t border-hairline px-4 py-2.5 md:hidden">
        <SearchBar />
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-hairline bg-surface px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              Catalog
            </Link>
            {isAdmin ? (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
              >
                Inventory admin
              </Link>
            ) : null}
            {!isAuthenticated ? (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-hairline pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-hairline bg-surface text-sm font-medium text-ink"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-accent text-sm font-medium text-white"
                >
                  Create account
                </Link>
              </div>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export default NavBar;
