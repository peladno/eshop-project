import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../Store/useCartStore';

export function CartWidget() {
  const totalItems = useCartStore((state) => state.totalItems);

  return (
    <Link
      to="/cart"
      aria-label={
        totalItems > 0
          ? `Shopping bag with ${totalItems} items`
          : 'Shopping bag'
      }
      className="relative inline-flex h-9 items-center gap-2 rounded-md border border-hairline bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">Bag</span>
      {totalItems > 0 ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-accent px-1.5 text-xs font-semibold text-white tabular-nums">
          {totalItems}
        </span>
      ) : null}
    </Link>
  );
}

export default CartWidget;
