import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../Shared/Button';
import ApiServices from '../../Services/ApiServices';
import { useProductsStore } from '../../Store/useProductsStore';
import { useNotificationStore } from '../../Store/useNotificationStore';
import { CATEGORIES } from '../../types';

const validBackendText = /^[a-zA-Z@/.0-9ÑñÁáÉéÍíÓóÚú -:/\s]+$/;

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a product name')
    .max(60, 'Name must be 60 characters or fewer')
    .regex(validBackendText, 'Use letters, numbers, and spaces only'),
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price')
    .refine(
      (val) => !Number.isNaN(Number(val)) && Number(val) > 0,
      'Enter a positive number'
    ),
  category: z.string().min(1, 'Select a category'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(240, 'Description must be 240 characters or fewer')
    .regex(validBackendText, 'Avoid unsupported special characters'),
  photo: z
    .string()
    .trim()
    .url('Enter a valid http:// or https:// image URL'),
  code: z
    .string()
    .trim()
    .regex(/^[0-9]+$/, 'Code must contain digits only'),
  stock: z
    .string()
    .trim()
    .regex(/^[0-9]+$/, 'Stock must be a whole number')
    .refine((val) => Number(val) > 0, 'Stock must be at least 1'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export function AdminItemForm() {
  const appendProduct = useProductsStore((state) => state.appendProduct);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      price: '',
      category: 'Electronics',
      description: '',
      photo: '',
      code: '',
      stock: '',
    },
  });

  const onSubmit = async (values: ProductFormValues) => {
    try {
      const response = await ApiServices.saveProduct(values);
      if (response.data && response.data._id) {
        appendProduct(response.data);
      }
      notifySuccess(`Added "${values.name}" to catalog`);
      reset();
    } catch {
      notifyError('Could not save product. Verify fields and admin access.');
    }
  };

  return (
    <section className="rounded-md border border-hairline bg-surface p-6">
      <h2 className="font-display text-lg font-bold text-ink">
        Add catalog item
      </h2>
      <p className="mt-1 text-xs text-muted">
        Publish a new item directly to the storefront inventory.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-5 space-y-4"
      >
        <div>
          <label
            htmlFor="admin-name"
            className="block text-xs font-medium text-ink"
          >
            Product name
          </label>
          <input
            id="admin-name"
            type="text"
            {...register('name')}
            className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
          />
          {errors.name ? (
            <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="admin-price"
              className="block text-xs font-medium text-ink"
            >
              Price (USD)
            </label>
            <input
              id="admin-price"
              type="text"
              inputMode="decimal"
              placeholder="120"
              {...register('price')}
              className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.price ? (
              <p className="mt-1 text-xs text-danger">{errors.price.message}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="admin-category"
              className="block text-xs font-medium text-ink"
            >
              Category
            </label>
            <select
              id="admin-category"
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
              htmlFor="admin-code"
              className="block text-xs font-medium text-ink"
            >
              SKU code
            </label>
            <input
              id="admin-code"
              type="text"
              inputMode="numeric"
              placeholder="1042"
              {...register('code')}
              className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.code ? (
              <p className="mt-1 text-xs text-danger">{errors.code.message}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="admin-stock"
              className="block text-xs font-medium text-ink"
            >
              Stock units
            </label>
            <input
              id="admin-stock"
              type="text"
              inputMode="numeric"
              placeholder="15"
              {...register('stock')}
              className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.stock ? (
              <p className="mt-1 text-xs text-danger">{errors.stock.message}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-photo"
            className="block text-xs font-medium text-ink"
          >
            Image URL
          </label>
          <input
            id="admin-photo"
            type="url"
            placeholder="https://..."
            {...register('photo')}
            className="mt-1.5 h-9 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
          />
          {errors.photo ? (
            <p className="mt-1 text-xs text-danger">{errors.photo.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="admin-description"
            className="block text-xs font-medium text-ink"
          >
            Description
          </label>
          <textarea
            id="admin-description"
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

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
        >
          Save product
        </Button>
      </form>
    </section>
  );
}

export default AdminItemForm;
