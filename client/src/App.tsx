import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './Components/NavBar';
import Footer from './Components/Footer';
import ItemListContainer from './Components/ItemListContainer';
import ItemDetailContainer from './Components/ItemDetailContainer';
import CartDetail from './Components/CartDetail';
import Notifications from './Shared/Notifications';
import Loader from './Shared/Loader';
import { useAuthStore } from './Store/useAuthStore';
import { useCartStore } from './Store/useCartStore';
import { useIsAuthenticated } from './utils/isLogin';
import { useIsAdmin } from './utils/roleAuthentication';

// Lazy-loaded secondary routes (Vercel bundle-dynamic-imports & bundle-conditional)
const Login = lazy(() => import('./Components/Login/Login'));
const Signup = lazy(() => import('./Components/Signup/SignUp'));
const Profile = lazy(() => import('./Components/Profile'));
const Orders = lazy(() => import('./Components/Orders'));
const ChatContainer = lazy(() => import('./Components/ChatContainer'));
const AdminPage = lazy(() => import('./Components/AdminPage'));
const ItemEditContainer = lazy(() => import('./Components/ItemEditContainer'));
const Error404 = lazy(() => import('./Components/Error404'));

export default function App() {
  const isAuthenticated = useIsAuthenticated();
  const isAdmin = useIsAdmin();
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?._id);
  const fetchCurrentUser = useAuthStore((state) => state.fetchCurrentUser);
  const fetchCart = useCartStore((state) => state.fetchCart);

  useEffect(() => {
    if (token) {
      void fetchCurrentUser();
    }
  }, [token, fetchCurrentUser]);

  useEffect(() => {
    if (token && userId) {
      void fetchCart(userId);
    }
  }, [token, userId, fetchCart]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Notifications />
        <NavBar />

        <div className="flex-1">
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<ItemListContainer />} />
              <Route
                path="/search/products/:keyword"
                element={<ItemListContainer />}
              />
              <Route path="/category/*" element={<ItemListContainer />} />
              <Route path="/item/:id" element={<ItemDetailContainer />} />
              <Route path="/cart" element={<CartDetail />} />

              <Route
                path="/login"
                element={
                  isAuthenticated ? <Navigate to="/" replace /> : <Login />
                }
              />
              <Route path="/signup" element={<Signup />} />

              <Route
                path="/profile"
                element={
                  isAuthenticated ? <Profile /> : <Navigate to="/login" replace />
                }
              />
              <Route
                path="/orders"
                element={
                  isAuthenticated ? <Orders /> : <Navigate to="/login" replace />
                }
              />
              <Route
                path="/chat"
                element={
                  isAuthenticated ? (
                    <ChatContainer />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              <Route
                path="/admin"
                element={isAdmin ? <AdminPage /> : <Navigate to="/" replace />}
              />
              <Route
                path="/itemEdit/:id"
                element={
                  isAdmin ? <ItemEditContainer /> : <Navigate to="/" replace />
                }
              />

              <Route path="*" element={<Error404 />} />
            </Routes>
          </Suspense>
        </div>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
