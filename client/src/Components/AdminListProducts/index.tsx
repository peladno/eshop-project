import { useEffect } from 'react';
import AdminItemList from '../AdminItemList';
import Loader from '../../Shared/Loader';
import { useProductsStore } from '../../Store/useProductsStore';

export function AdminListProducts() {
  const items = useProductsStore((state) => state.items);
  const loading = useProductsStore((state) => state.loading);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    if (items.length === 0) {
      void fetchProducts('', '');
    }
  }, [items.length, fetchProducts]);

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold text-ink">
          Active catalog
        </h2>
        <span className="text-xs text-muted tabular-nums">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {loading ? (
        <Loader message="Loading inventory..." />
      ) : items.length === 0 ? (
        <div className="rounded-md border border-hairline bg-surface p-10 text-center text-sm text-muted">
          No catalog items yet. Use the form to publish your first product.
        </div>
      ) : (
        <AdminItemList products={items} />
      )}
    </section>
  );
}

export default AdminListProducts;
