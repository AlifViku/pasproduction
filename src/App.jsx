import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useStore } from './store/useStore';
import CustomerLayout from './components/layouts/CustomerLayout';
import AdminLayout from './components/layouts/AdminLayout';
import Home from './pages/customer/Home';
import Design3D from './pages/customer/Design3D';
import OrderForm from './pages/customer/OrderForm';
import OrderStatus from './pages/customer/OrderStatus';
import DetailPesanan from './pages/customer/DetailPesanan';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminDesigns from './pages/admin/AdminDesigns';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminSettings from './pages/admin/AdminSettings';
import AdminProducts from './pages/admin/AdminProducts';
import AdminPayments from './pages/admin/AdminPayments';
import AdminOrderStatus from './pages/admin/AdminOrderStatus';
import AdminDesignPreview from './pages/admin/AdminDesignPreview';
import AdminFinances from './pages/admin/AdminFinances';
import AdminDetailPesanan from './pages/admin/AdminDetailPesanan';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';
import LupaPassword from './pages/auth/LupaPassword';
import ResetPassword from './pages/auth/ResetPassword';
import CustomerDashboard from './pages/customer/CustomerDashboard';

// Katalog komponen hanya ada saat development; di build produksi import ini dibuang.
const KatalogKomponen = import.meta.env.DEV ? lazy(() => import('./pages/dev/KatalogKomponen')) : null;
const ContohKaos = import.meta.env.DEV ? lazy(() => import('./pages/dev/ContohKaos')) : null;

function WajibMasuk({ role }) {
  const currentUser = useStore(state => state.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  if (role && currentUser.role !== role) return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}

function App() {
  const segarkanUser = useStore(state => state.segarkanUser);

  useEffect(() => {
    segarkanUser();
  }, [segarkanUser]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lupa-password" element={<LupaPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        {KatalogKomponen && (
          <Route
            path="/dev/komponen"
            element={
              <Suspense fallback={null}>
                <KatalogKomponen />
              </Suspense>
            }
          />
        )}
        {ContohKaos && (
          <Route
            path="/dev/kaos"
            element={
              <Suspense fallback={null}>
                <ContohKaos />
              </Suspense>
            }
          />
        )}

        {/* Customer Routes */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route element={<WajibMasuk />}>
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route element={<WajibMasuk role="customer" />}>
            <Route path="dashboard" element={<CustomerDashboard />} />
            <Route path="design" element={<Design3D />} />
            <Route path="order" element={<OrderForm />} />
            <Route path="status" element={<OrderStatus />} />
            <Route path="status/:id" element={<DetailPesanan />} />
            <Route path="preview/:id" element={<AdminDesignPreview />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<WajibMasuk role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminDetailPesanan />} />
            <Route path="orders/preview/:id" element={<AdminDesignPreview />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="status" element={<AdminOrderStatus />} />
            <Route path="finances" element={<AdminFinances />} />
            <Route path="designs" element={<AdminDesigns />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
