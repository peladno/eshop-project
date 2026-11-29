import type { Order } from '../../types';

interface OrdersListProps {
  item: Order;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function OrdersList({ item }: OrdersListProps) {
  return (
    <article className="catalog-cell rounded-md border border-hairline bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <p className="text-xs text-muted">Order #{item._id}</p>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            Placed {item.timeStamp}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-muted">Total</span>
          <p className="font-display text-lg font-bold text-ink tabular-nums">
            {priceFormatter.format(item.total)}
          </p>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-hairline text-sm">
        {item.products?.map((entry, idx) => {
          const prod = entry._id;
          return (
            <li
              key={`${prod?._id ?? idx}-${idx}`}
              className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
            >
              <span className="font-medium text-ink">
                {prod?.name ?? 'Catalog item'}
              </span>
              <span className="text-xs text-muted tabular-nums">
                Qty {entry.count}
              </span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export default OrdersList;
