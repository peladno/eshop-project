import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PackageSearch, RefreshCw } from 'lucide-react';
import ItemList from '../ItemList';
import Categories from '../Categories';
import { ProductGridSkeleton } from '../../Shared/Loader';
import Button from '../../Shared/Button';
import { useProductsStore } from '../../Store/useProductsStore';
import { CATEGORIES } from '../../types';

export function ItemListContainer() {
  const location = useLocation();
  const params = useParams<{ keyword?: string; '*'?: string }>();
  const keyword = params.keyword ?? '';
  const activeCategory = location.pathname.startsWith('/category/')
    ? decodeURIComponent(params['*'] ?? '')
    : '';

  const items = useProductsStore((state) => state.items);
  const loading = useProductsStore((state) => state.loading);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts(keyword, activeCategory);
  }, [keyword, activeCategory, fetchProducts]);

  const isFiltered = Boolean(keyword || activeCategory);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Editorial storefront header on unfiltered root; collapses when searching/filtering */}
      {!isFiltered ? (
        <section className="mb-8 flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everyday instruments &amp; objects, built to last.
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted sm:text-base">
              Precision electronics, optical gear, workspace tools, and home
              essentials organized in one direct catalog.
            </p>
          </div>

          <dl className="flex shrink-0 items-center gap-8 border-t border-hairline pt-4 lg:border-t-0 lg:pt-0">
            <div>
              <dt className="text-xs text-muted">Departments</dt>
              <dd className="mt-0.5 font-display text-xl font-semibold text-ink tabular-nums">
                {CATEGORIES.length}
              </dd>
            </div>
            <div className="h-8 w-px bg-hairline" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Catalog items</dt>
              <dd className="mt-0.5 font-display text-xl font-semibold text-ink tabular-nums">
                {loading ? '—' : items.length}
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <section className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">
              {activeCategory
                ? activeCategory
                : `Results for "${keyword}"`}
            </h1>
            <p className="mt-1 text-xs text-muted tabular-nums">
              {loading
                ? 'Searching catalog...'
                : `${items.length} ${items.length === 1 ? 'item' : 'items'} found`}
            </p>
          </div>
          <Link
            to="/"
            className="text-xs font-medium text-accent hover:underline"
          >
            Reset filters
          </Link>
        </section>
      )}

      <div className="mb-6">
        <Categories activeCategory={activeCategory} />
      </div>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : error ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-md border border-hairline bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Catalog server unavailable
            </h2>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchProducts(keyword, activeCategory)}
          >
            <RefreshCw className="mr-1.5 inline h-3.5 w-3.5" />
            Retry connection
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-hairline bg-surface px-6 py-16 text-center">
          <PackageSearch className="h-9 w-9 stroke-[1.5] text-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            No matching products
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted">
            {isFiltered
              ? 'No items matched your current filter. Clear your filter to browse the full catalog.'
              : 'No products have been added to the catalog yet.'}
          </p>
          {isFiltered ? (
            <Link to="/" className="mt-5">
              <Button variant="secondary" size="sm">
                Show all items
              </Button>
            </Link>
          ) : null}
        </div>
      ) : (
        <ItemList products={items} />
      )}
    </main>
  );
}

export default ItemListContainer;
