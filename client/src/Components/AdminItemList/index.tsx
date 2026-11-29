import ItemAdmin from '../ItemAdmin/ItemAdmin';
import type { Product } from '../../types';

interface AdminItemListProps {
  products: Product[];
}

export function AdminItemList({ products }: AdminItemListProps) {
  return (
    <div className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
      {products.map((product) => (
        <ItemAdmin
          key={product._id}
          id={product._id}
          photo={product.photo}
          name={product.name}
          price={product.price}
          stock={product.stock}
          category={product.category}
        />
      ))}
    </div>
  );
}

export default AdminItemList;
