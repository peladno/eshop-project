import axios from 'axios';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ItemDetail from '../ItemDetail';
import ApiServices from '../../Services/ApiServices';
import type { Product } from '../../types';

export function ItemDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError('Invalid product identifier.');
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    ApiServices.getProductId(id, controller.signal)
      .then((res) => {
        const data = res.data as Product & { error?: string };
        if (data.error) {
          setError(data.error);
          setItem(null);
        } else {
          setItem(data);
        }
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setError('Unable to load product details from the catalog server.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  return (
    <main className="w-full">
      <ItemDetail item={item} loading={loading} error={error} />
    </main>
  );
}

export default ItemDetailContainer;
