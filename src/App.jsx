import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import StoreLayout from './components/StoreLayout.jsx';
import Home from './pages/Home.jsx';
import Product from './pages/Product.jsx';

const Admin = lazy(() => import('./pages/admin/Admin.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <CartProvider>
          <Routes>
            <Route element={<StoreLayout />}>
              <Route index element={<Home />} />
              <Route path="producto/:slug" element={<Product />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            <Route
              path="admin"
              element={
                <Suspense fallback={null}>
                  <Admin />
                </Suspense>
              }
            />
          </Routes>
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  );
}
