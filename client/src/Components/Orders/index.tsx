import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import OrdersList from '../OrdersList';
import { OrdersSkeleton } from '../../Shared/Loader';
import Button from '../../Shared/Button';
import ApiServices from '../../Services/ApiServices';
import { useAuthStore } from '../../Store/useAuthStore';
import type { Order } from '../../types';

export function Orders() {
  const user = useAuthStore((state) => state.user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    ApiServices.allOrders(user._id, controller.signal)
      .then((res) => {
        setOrders(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setOrders([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [user?._id]);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex items-baseline justify-between border-b border-hairline pb-4">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Order history
        </h1>
        {!loading ? (
          <span className="text-xs text-muted tabular-nums">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        ) : null}
      </div>

      {loading ? (
        <OrdersSkeleton count={3} />
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-hairline bg-surface px-6 py-16 text-center">
          <Package className="h-10 w-10 stroke-[1.5] text-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            No orders placed yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Once you complete an order, its item summary and total will appear
            here.
          </p>
          <Link to="/" className="mt-6">
            <Button variant="primary">Browse catalog</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrdersList key={order._id} item={order} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Orders;
