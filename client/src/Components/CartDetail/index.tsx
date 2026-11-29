import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import CartDetailItem from '../CartDetailItem';
import Button from '../../Shared/Button';
import Loader from '../../Shared/Loader';
import { useAuthStore } from '../../Store/useAuthStore';
import { useCartStore } from '../../Store/useCartStore';
import { useNotificationStore } from '../../Store/useNotificationStore';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function CartDetail() {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const cart = useCartStore((state) => state.cart);
  const totalItems = useCartStore((state) => state.totalItems);
  const totalPrice = useCartStore((state) => state.totalPrice);
  const loading = useCartStore((state) => state.loading);
  const mutating = useCartStore((state) => state.mutating);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const checkout = useCartStore((state) => state.checkout);

  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  useEffect(() => {
    if (token && user?._id) {
      void fetchCart(user._id);
    }
  }, [token, user?._id, fetchCart]);

  const ownerId = cart?.user?._id ?? user?._id;
  const products = cart?.products ?? [];
  const hasProducts = products.length > 0;

  const handleCheckout = async () => {
    if (!ownerId) return;
    try {
      await checkout(ownerId);
      notifySuccess('Order placed. Confirmation is on its way.');
      navigate('/orders');
    } catch {
      notifyError('Could not complete your order. Please try again.');
    }
  };

  const handleClear = async () => {
    if (!ownerId) return;
    try {
      await clearCart(ownerId);
      notifySuccess('Cleared shopping bag');
    } catch {
      notifyError('Could not clear your bag');
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex items-baseline justify-between border-b border-hairline pb-4">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Shopping bag
        </h1>
        <span className="text-xs text-muted tabular-nums">
          {totalItems} {totalItems === 1 ? 'item' : 'items'}
        </span>
      </div>

      {loading ? (
        <Loader message="Loading your bag..." />
      ) : !hasProducts ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-hairline bg-surface px-6 py-16 text-center">
          <ShoppingBag className="h-10 w-10 stroke-[1.5] text-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            Your bag is empty
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            {token
              ? 'Explore the catalog to add instruments, tools, or everyday essentials.'
              : 'Sign in to view saved items in your bag or browse the catalog.'}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Link to="/">
              <Button variant="primary">Browse catalog</Button>
            </Link>
            {!token ? (
              <Link to="/login">
                <Button variant="secondary">Sign in</Button>
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <CartDetailItem
              products={products}
              disabled={mutating}
              onRemoveFromCart={removeItem}
            />
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-md border border-hairline bg-surface p-6">
              <h2 className="font-display text-base font-semibold text-ink">
                Order summary
              </h2>

              <dl className="mt-4 space-y-3 border-t border-b border-hairline py-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Items ({totalItems})</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {priceFormatter.format(totalPrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd className="text-muted">Calculated on dispatch</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-display text-xl font-bold text-ink tabular-nums">
                  {priceFormatter.format(totalPrice)}
                </span>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={mutating}
                  onClick={() => void handleCheckout()}
                >
                  Place order
                </Button>

                <Link to="/">
                  <Button variant="secondary" fullWidth>
                    Continue browsing
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  disabled={mutating}
                  onClick={() => void handleClear()}
                >
                  Clear bag
                </Button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default CartDetail;
