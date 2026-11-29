import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';

interface ItemProps {
  id: string;
  photo: string;
  name: string;
  price: number;
  category?: string;
  stock?: number;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export const Item = memo(function Item({
  id,
  photo,
  name,
  price,
  category,
  stock,
}: ItemProps) {
  const [imgError, setImgError] = useState(false);
  const inStock = stock === undefined || stock > 0;

  return (
    <Link
      to={`/item/${id}`}
      className="catalog-cell group flex flex-col border-r border-b border-hairline bg-surface p-4 transition-colors duration-150 hover:bg-subtle/40 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-subtle">
        {photo && !imgError ? (
          <img
            src={photo}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <Package className="h-8 w-8 stroke-[1.5]" />
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-2">
        <div>
          {category ? (
            <p className="text-xs text-muted">{category}</p>
          ) : null}
          <h2 className="mt-0.5 line-clamp-2 font-display text-base font-semibold text-ink group-hover:text-accent">
            {name}
          </h2>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-sm font-semibold text-ink tabular-nums">
            {priceFormatter.format(price)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                inStock ? 'bg-ok' : 'bg-danger'
              }`}
              aria-hidden="true"
            />
            {inStock ? 'In stock' : 'Sold out'}
          </span>
        </div>
      </div>
    </Link>
  );
});

export default Item;
