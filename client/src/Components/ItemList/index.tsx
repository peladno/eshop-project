import Item from '../Item';
import type { Product } from '../../types';

interface ItemListProps {
  products: Product[];
}

export function ItemList({ products }: ItemListProps) {
  return (
    <div className="grid grid-cols-1 border-t border-l border-hairline sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <Item
          key={product._id}
          id={product._id}
          photo={product.photo}
          name={product.name}
          price={product.price}
          category={product.category}
          stock={product.stock}
        />
      ))}
    </div>
  );
}

export default ItemList;
