import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Pencil, Trash2 } from 'lucide-react';
import Button from '../../Shared/Button';
import ApiServices from '../../Services/ApiServices';
import { useProductsStore } from '../../Store/useProductsStore';
import { useNotificationStore } from '../../Store/useNotificationStore';

interface ItemAdminProps {
  id: string;
  name: string;
  price: number;
  photo: string;
  stock: number;
  category?: string;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function ItemAdmin({
  id,
  name,
  price,
  photo,
  stock,
  category,
}: ItemAdminProps) {
  const removeProduct = useProductsStore((state) => state.removeProduct);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await ApiServices.deleteProduct(id);
      removeProduct(id);
      notifySuccess(`Deleted "${name}"`);
    } catch {
      notifyError('Could not delete product');
      setDeleting(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-hairline bg-subtle">
          {photo ? (
            <img src={photo} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted">
              <Package className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-ink">
            {name}
          </p>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            {priceFormatter.format(price)} &middot; {stock} in stock
            {category ? ` · ${category}` : ''}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link to={`/itemEdit/${id}`}>
          <Button variant="secondary" size="sm">
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        </Link>
        <Button
          variant="danger"
          size="sm"
          loading={deleting}
          onClick={() => void handleDelete()}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>
    </div>
  );
}

export default ItemAdmin;
