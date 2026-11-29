import { Link } from 'react-router-dom';
import { Package, Trash2 } from 'lucide-react';
import { useAuthStore } from '../../Store/useAuthStore';
import { useNotificationStore } from '../../Store/useNotificationStore';
import type { CartItemEntry } from '../../types';

interface CartDetailItemProps {
  products: CartItemEntry[];
  disabled?: boolean;
  onRemoveFromCart: (userId: string, productId: string) => Promise<void>;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function CartDetailItem({
  products,
  disabled = false,
  onRemoveFromCart,
}: CartDetailItemProps) {
  const user = useAuthStore((state) => state.user);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const handleRemove = async (productId: string, productName: string) => {
    if (!user?._id) return;
    try {
      await onRemoveFromCart(user._id, productId);
      notifySuccess(`Removed ${productName} from bag`);
    } catch {
      notifyError('Could not remove item from bag');
    }
  };

  return (
    <ul className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
      {products.map((entry, idx) => {
        const product = entry._id;
        if (!product) return null;

        const lineTotal = product.price * entry.count;

        return (
          <li
            key={`${product._id}-${idx}`}
            className="flex items-center gap-4 p-4 sm:gap-5 sm:p-5"
          >
            <Link
              to={`/item/${product._id}`}
              className="h-20 w-20 shrink-0 overflow-hidden rounded-sm border border-hairline bg-subtle"
            >
              {product.photo ? (
                <img
                  src={product.photo}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted">
                  <Package className="h-5 w-5" />
                </div>
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <Link
                  to={`/item/${product._id}`}
                  className="font-display text-base font-semibold text-ink hover:text-accent"
                >
                  {product.name}
                </Link>
                <p className="mt-0.5 text-xs text-muted tabular-nums">
                  Qty {entry.count} &times; {priceFormatter.format(product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="text-sm font-semibold text-ink tabular-nums">
                  {priceFormatter.format(lineTotal)}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => void handleRemove(product._id, product.name)}
                  aria-label={`Remove ${product.name} from bag`}
                  className="rounded-md p-2 text-muted transition-colors hover:bg-subtle hover:text-danger disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default CartDetailItem;
