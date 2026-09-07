import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './providers/AuthProvider.jsx';
import { MainLayout } from '../components/layout/MainLayout.jsx';
import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { RegisterPage } from '../pages/auth/RegisterPage.jsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx';
import { ProductsPage } from '../pages/products/ProductListPage.jsx';
import { ProductCreatePage } from '../pages/products/ProductCreatePage.jsx';
import { ProductEditPage } from '../pages/products/ProductEditPage.jsx';
import { SalesHistoryPage } from '../pages/sales/SalesHistoryPage.jsx';
import { NewSalePage } from '../pages/sales/NewSalePage.jsx';
import { CustomerListPage } from '../pages/customers/CustomerListPage.jsx';
import { CustomerDetailPage } from '../pages/customers/CustomerDetailPage.jsx';
import { SupplierListPage } from '../pages/suppliers/SupplierListPage.jsx';
import { ShopSettingsPage } from '../pages/shop/ShopSettingsPage.jsx';
import { PublicCatalogPage } from '../pages/public/PublicCatalogPage.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';

// Guard for protected merchant routes
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState message="Vérification de la session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Guard for guest-only routes (login/register)
const GuestRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Chargement..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Guest Auth Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      {/* Public Catalog Routes (accessible to all) */}
      <Route path="/boutique/:slug" element={<PublicCatalogPage />} />

      {/* Merchant Dashboard & Management (Protected) */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/new" element={<ProductCreatePage />} />
        <Route path="/products/:id/edit" element={<ProductEditPage />} />
        <Route path="/sales" element={<SalesHistoryPage />} />
        <Route path="/sales/new" element={<NewSalePage />} />
        <Route path="/customers" element={<CustomerListPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/suppliers" element={<SupplierListPage />} />
        <Route path="/shop" element={<ShopSettingsPage />} />
      </Route>

      {/* Default Catch-all redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
