import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Package, Phone, User as UserIcon } from 'lucide-react';
import Loader from '../../Shared/Loader';
import Button from '../../Shared/Button';
import { useAuthStore } from '../../Store/useAuthStore';

export function Profile() {
  const user = useAuthStore((state) => state.user);
  const hydratingUser = useAuthStore((state) => state.hydratingUser);
  const [avatarError, setAvatarError] = useState(false);

  if (hydratingUser || !user) {
    return <Loader message="Loading your profile..." />;
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 border-b border-hairline pb-4">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Account profile
        </h1>
      </div>

      <section className="rounded-md border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex flex-col items-start gap-5 border-b border-hairline pb-6 sm:flex-row sm:items-center">
          {user.photo && !avatarError ? (
            <img
              src={user.photo}
              alt={user.name || user.username}
              onError={() => setAvatarError(true)}
              className="h-20 w-20 rounded-full border border-hairline object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-hairline bg-subtle text-muted">
              <UserIcon className="h-8 w-8 stroke-[1.5]" />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-ink">
                {user.name}
              </h2>
              {user.role === 'admin' ? (
                <span className="rounded-sm bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">
                  Admin
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-sm text-muted">@{user.username}</p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <div>
              <dt className="text-xs text-muted">Email</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {user.email}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <div>
              <dt className="text-xs text-muted">Phone</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink tabular-nums">
                {user.phone}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <div>
              <dt className="text-xs text-muted">Shipping address</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {user.address}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
          <Link to="/orders">
            <Button variant="secondary" size="sm">
              <Package className="mr-1.5 inline h-4 w-4" />
              View order history
            </Button>
          </Link>
          <Link to="/chat">
            <Button variant="secondary" size="sm">
              Open support chat
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Profile;
