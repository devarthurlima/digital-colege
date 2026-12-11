import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ScrollToTop from "./components/ScrollToTop";
import Layout from "./pages/Layout";
import HomePage from "./pages/HomePage";
import ProductListingPage from "./pages/ProductListingPage";
import ProductViewPage from "./pages/ProductViewPage";
import CartPage from "./pages/CartPage";
import CategoriesPage from "./pages/CategoriesPage";
import OrdersPage from "./pages/OrdersPage";
import AuthPage from "./pages/AuthPage";
import InstitutionalPage from "./pages/InstitutionalPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/produtos" element={<ProductListingPage />} />
              <Route path="/produtos/:id" element={<ProductViewPage />} />
              <Route path="/categorias" element={<CategoriesPage />} />
              <Route path="/carrinho" element={<CartPage />} />
              <Route path="/meus-pedidos" element={<OrdersPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/cadastro" element={<AuthPage mode="register" />} />
              <Route
                path="/sobre"
                element={<InstitutionalPage pageKey="sobre" />}
              />
              <Route
                path="/seguranca"
                element={<InstitutionalPage pageKey="seguranca" />}
              />
              <Route
                path="/wishlist"
                element={<InstitutionalPage pageKey="wishlist" />}
              />
              <Route
                path="/blog"
                element={<InstitutionalPage pageKey="blog" />}
              />
              <Route
                path="/trabalhe-conosco"
                element={<InstitutionalPage pageKey="trabalhe-conosco" />}
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
