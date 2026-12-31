import LoginScreen from '@/src/features/Auth/views/LoginScreen';
import CheckoutScreen from '@features/Checkout/views/CheckoutScreen';
import HomeScreen from '@features/Home/views/HomeScreen';
import PaymentScreen from '@features/Payment/views/PaymentScreen';
import CatalogScreen from '@features/Products/views/CatalogScreen';
import ProductScreen from '@features/Products/views/ProductScreen';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../layout/AdminLayout';
import NotFoundScreen from '../layout/NotFoundScreen';
import { StoreLayout } from '../layout/StoreLayout';
import { RoutesEnum } from '../types/RoutesEnum';
import { PrivateRoute } from './PrivateRoute';

const DashboardScreen = lazy(() => import('@features/Dashboard/views/DashboardScreen'));

export function AppRouter() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { refetchOnWindowFocus: false },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path={RoutesEnum.HOME} element={<HomeScreen />} />
            <Route path={RoutesEnum.PRODUCTS} element={<CatalogScreen />} />
            <Route path={RoutesEnum.PRODUCT} element={<ProductScreen />} />
            <Route path={RoutesEnum.CHECKOUT} element={<CheckoutScreen />} />
            <Route path={RoutesEnum.PAYMENT} element={<PaymentScreen />} />
            <Route path="*" element={<NotFoundScreen />} />
          </Route>
          <Route path={RoutesEnum.LOGIN} element={<LoginScreen />} />
          <Route element={<PrivateRoute />}>
            <Route element={<AdminLayout />}>
              <Route path={RoutesEnum.ADMIN} element={<DashboardScreen />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
