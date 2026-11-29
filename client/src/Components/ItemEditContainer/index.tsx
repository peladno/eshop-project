import axios from 'axios';
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import ItemEditDetail from '../ItemEditDetail';
import ApiServices from '../../Services/ApiServices';
import { useIsAdmin } from '../../utils/roleAuthentication';
import type { Product } from '../../types';

export function ItemEditContainer() {
  const admin = useIsAdmin();
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !admin) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    ApiServices.getProductId(id, controller.signal)
      .then((res) => {
        setItem(res.data);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          setItem(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, admin]);

  if (!admin) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <ItemEditDetail item={item} loading={loading} />
    </main>
  );
}

export default ItemEditContainer;
