import { X } from 'lucide-react';
import { useNotificationStore } from '../../Store/useNotificationStore';
import type { ToastSeverity } from '../../types';

const indicatorColor: Record<ToastSeverity, string> = {
  success: 'bg-ok',
  error: 'bg-danger',
  info: 'bg-accent',
};

export function Notifications() {
  const toasts = useNotificationStore((state) => state.toasts);
  const dismiss = useNotificationStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-md border border-hairline bg-surface px-4 py-3 text-sm text-ink shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${indicatorColor[toast.severity]}`}
              aria-hidden="true"
            />
            <p className="leading-snug">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-muted transition-colors hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default Notifications;
