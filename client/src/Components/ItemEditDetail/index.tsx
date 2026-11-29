import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import {
  productFormSchema,
  type ProductFormValues,
} from '../AdminItemForm';
import Button from '../../Shared/Button';
import Loader from '../../Shared/Loader';
import ApiServices from '../../Services/ApiServices';
import { useNotificationStore } from '../../Store/useNotificationStore';
import { CATEGORIES, type Product } from '../../types';

interface ItemEditDetailProps {
  item: Product | null;
  loading: boolean;
}

export function ItemEditDetail({ item, loading }: ItemEditDetailProps) {
  const navigate = useNavigate();
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    values: item
      ? {
          name: item.name ?? '',
          price: String(item.price ?? ''),
          category: item.category || 'Electronics',
          description: item.description ?? '',
          photo: item.photo ?? '',
          code: String(item.code ?? ''),
          stock: String(item.stock ?? ''),
        }
      : {
          name: '',
          price: '',
          category: 'Electronics',
          description: '',
          photo: '',
          code: '',
          stock: '',
        },
  });

  if (loading) {
    return <Loader message="Loading product record..." />;
  }

  if (!item || !item._id) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted">Product record not found.</p>
        <Link to="/admin" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">
            Back to inventory
          </Button>
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: ProductFormValues) => {
    try {
      await ApiServices.updateProducts(item._id, values);
      notifySuccess(`Updated "${values.name}"`);
      navigate('/admin');
    } catch {
      notifyError('Could not update product');
    }
  };

  return (
    <div>
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to inventory
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Live Record Preview */}
        <aside className="lg:col-span-5">
          <div className="rounded-md border border-hairline bg-surface p-5">
            <div className="aspect-square w-full overflow-hidden rounded-sm bg-subtle">
              <img
                src={item.photo}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-4 text-xs text-muted">ID: {item._id}</p>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">
              {item.name}
            </h2>
            <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
              ${item.price} &middot; {item.stock} units
            </p>
          </div>
        </aside>

        {/* Edit Form */}
        <section className="rounded-md border border-hairline bg-surface p-6 lg:col-span-7">
          <h1 className="font-display text-xl font-bold text-ink">
            Edit product
          </h1>
          <p className="mt-1 text-xs text-muted">
            Modify product fields and save changes to update the storefront.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="edit-name"
                className="block text-xs font-medium text-ink"
              >
                Product name
              </label>
              <input
                id="edit-name"
                type="text"
                {...register('name')}
                className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-price"
                  className="block text-xs font-medium text-ink"
                >
                  Price (USD)
                </label>
                <input
                  id="edit-price"
                  type="text"
                  inputMode="decimal"
                  {...register('price')}
                  className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
                />
                {errors.price ? (
                  <p className="mt-1 text-xs text-danger">
                    {errors.price.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-xs font-medium text-ink"
                >
                  Category
                </label>
                <select
                  id="edit-category"
                  {...register('category')}
                  className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-2.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-code"
                  className="block text-xs font-medium text-ink"
                >
                  SKU code
                </label>
                <input
                  id="edit-code"
                  type="text"
                  inputMode="numeric"
                  {...register('code')}
                  className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
                />
                {errors.code ? (
                  <p className="mt-1 text-xs text-danger">
                    {errors.code.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="edit-stock"
                  className="block text-xs font-medium text-ink"
                >
                  Stock units
                </label>
                <input
                  id="edit-stock"
                  type="text"
                  inputMode="numeric"
                  {...register('stock')}
                  className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
                />
                {errors.stock ? (
                  <p className="mt-1 text-xs text-danger">
                    {errors.stock.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-photo"
                className="block text-xs font-medium text-ink"
              >
                Image URL
              </label>
              <input
                id="edit-photo"
                type="url"
                {...register('photo')}
                className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.photo ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.photo.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="edit-description"
                className="block text-xs font-medium text-ink"
              >
                Description
              </label>
              <textarea
                id="edit-description"
                rows={3}
                {...register('description')}
                className="mt-1.5 w-full rounded-md border border-hairline bg-canvas p-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.description ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link to="/admin">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Save changes
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default ItemEditDetail;
