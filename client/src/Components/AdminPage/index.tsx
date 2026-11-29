import { Navigate } from 'react-router-dom';
import AdminItemForm from '../AdminItemForm';
import AdminListProducts from '../AdminListProducts';
import { useIsAdmin } from '../../utils/roleAuthentication';

export function AdminPage() {
  const admin = useIsAdmin();

  if (!admin) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 border-b border-hairline pb-4">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Inventory management
        </h1>
        <p className="mt-1 text-sm text-muted">
          Create, edit, or remove products from the live catalog.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AdminItemForm />
        </div>
        <div className="lg:col-span-7">
          <AdminListProducts />
        </div>
      </div>
    </main>
  );
}

export default AdminPage;
