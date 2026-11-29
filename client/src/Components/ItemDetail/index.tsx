import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Package } from 'lucide-react';
import ItemCount from '../ItemCount';
import Modal from '../../Shared/Modal';
import Button from '../../Shared/Button';
import { ProductDetailSkeleton } from '../../Shared/Loader';
import { useAuthStore } from '../../Store/useAuthStore';
import { useCartStore } from '../../Store/useCartStore';
import { useNotificationStore } from '../../Store/useNotificationStore';
import type { Product } from '../../types';

interface ItemDetailProps {
  item: Product | null;
  loading: boolean;
  error?: string | null;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function ItemDetail({ item, loading, error }: ItemDetailProps) {
  const user = useAuthStore((state) => state.user);
  const addItem = useCartStore((state) => state.addItem);
  const mutating = useCartStore((state) => state.mutating);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !item || !item._id) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          {error ?? 'This item may have been removed from the catalog.'}
        </p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="secondary">Back to catalog</Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = async (count: number) => {
    if (!user?._id) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await addItem(user._id, item, count);
      notifySuccess(`Added ${count} × ${item.name} to bag`);
    } catch {
      notifyError('Could not add item to bag. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <Link
          to={item.category ? `/category/${item.category}` : '/'}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {item.category ? `Back to ${item.category}` : 'Back to catalog'}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Product Stage */}
        <div className="lg:col-span-7">
          <div className="aspect-square w-full overflow-hidden rounded-md border border-hairline bg-subtle">
            {item.photo && !imgError ? (
              <img
                src={item.photo}
                alt={item.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
                <Package className="h-12 w-12 stroke-[1.25]" />
                <span className="text-sm">Image unavailable</span>
              </div>
            )}
          </div>
        </div>

        {/* Specifications & Purchase Controls */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span>{item.category || 'Catalog item'}</span>
              {item.code ? (
                <span className="tabular-nums">Ref. #{item.code}</span>
              ) : null}
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              {item.name}
            </h1>

            <p className="mt-3 font-display text-2xl font-semibold text-ink tabular-nums">
              {priceFormatter.format(item.price)}
            </p>

            <div className="mt-5 border-t border-b border-hairline py-5">
              <p className="max-w-[65ch] text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between text-xs">
              <span className="text-muted">Availability</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.stock > 0 ? 'bg-ok' : 'bg-danger'
                  }`}
                />
                {item.stock > 0 ? `${item.stock} units ready` : 'Out of stock'}
              </span>
            </div>

            <div className="mt-6">
              <ItemCount
                stock={item.stock}
                initial={1}
                loading={mutating}
                onAddToCart={handleAddToCart}
                onRequireAuth={() => setAuthModalOpen(true)}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/">
                <Button variant="secondary" fullWidth size="md">
                  Continue browsing
                </Button>
              </Link>
              <Link to="/cart">
                <Button variant="secondary" fullWidth size="md">
                  View bag
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Sign in to add items"
      >
        <p className="leading-relaxed">
          Sign in to your account or create one in seconds to save items to your
          shopping bag and place orders.
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <Link to="/signup" onClick={() => setAuthModalOpen(false)}>
            <Button variant="secondary" size="sm">
              Create account
            </Button>
          </Link>
          <Link to="/login" onClick={() => setAuthModalOpen(false)}>
            <Button variant="primary" size="sm">
              Sign in
            </Button>
          </Link>
        </div>
      </Modal>
    </div>
  );
}

export default ItemDetail;
