import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Button from '../../Shared/Button';
import { useAuthStore } from '../../Store/useAuthStore';

interface ItemCountProps {
  stock: number;
  initial?: number;
  loading?: boolean;
  onAddToCart: (count: number) => void;
  onRequireAuth: () => void;
}

export function ItemCount({
  stock,
  initial = 1,
  loading = false,
  onAddToCart,
  onRequireAuth,
}: ItemCountProps) {
  const isAuthenticated = useAuthStore((state) => Boolean(state.token && state.user));
  const [count, setCount] = useState(() => (stock > 0 ? Math.min(initial, stock) : 1));

  const outOfStock = stock <= 0;

  const decrement = () => {
    setCount((prev) => (prev > 1 ? prev - 1 : prev));
  };

  const increment = () => {
    setCount((prev) => (prev < stock ? prev + 1 : prev));
  };

  const handleAction = () => {
    if (outOfStock) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onAddToCart(count);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div
        role="group"
        aria-label="Quantity selector"
        className="inline-flex h-11 items-center justify-between rounded-md border border-hairline bg-surface px-1 sm:w-32"
      >
        <button
          type="button"
          onClick={decrement}
          disabled={outOfStock || count <= 1}
          aria-label="Decrease quantity"
          className="inline-flex h-9 w-9 items-center justify-center rounded text-muted transition-colors hover:bg-subtle hover:text-ink disabled:opacity-40 cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="min-w-8 text-center text-sm font-semibold text-ink tabular-nums">
          {outOfStock ? 0 : count}
        </span>

        <button
          type="button"
          onClick={increment}
          disabled={outOfStock || count >= stock}
          aria-label="Increase quantity"
          className="inline-flex h-9 w-9 items-center justify-center rounded text-muted transition-colors hover:bg-subtle hover:text-ink disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <Button
        variant="primary"
        size="lg"
        loading={loading}
        disabled={outOfStock}
        onClick={handleAction}
        className="flex-1"
      >
        {outOfStock ? 'Out of stock' : 'Add to bag'}
      </Button>
    </div>
  );
}

export default ItemCount;
