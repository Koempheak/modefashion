import { Route, Routes } from 'react-router-dom';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import Header from './components/Header';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from './hooks/useCart';
import { LanguageProvider } from './hooks/useLanguage';
import { OrderProvider } from './hooks/useOrders';
import { ProductProvider } from './hooks/useProducts';
import { ToastProvider } from './hooks/useToast';
import { WishlistProvider } from './hooks/useWishlist';
import About from './pages/About';
import Accessories from './pages/Accessories';
import AdminDashboard from './pages/AdminDashboard';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Men from './pages/Men';
import MyOrders from './pages/MyOrders';
import NotFound from './pages/NotFound';
import OrderConfirmation from './pages/OrderConfirmation';
import ProductDetails from './pages/ProductDetails';
import Shop from './pages/Shop';
import Wishlist from './pages/Wishlist';
import Women from './pages/Women';

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <ProductProvider>
          <OrderProvider>
            <CartProvider>
              <WishlistProvider>
                <ScrollToTop />
                <div className="flex min-h-screen flex-col bg-cream">
                  <Header />
                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/women" element={<Women />} />
                      <Route path="/men" element={<Men />} />
                      <Route path="/accessories" element={<Accessories />} />
                      <Route path="/product/:id" element={<ProductDetails />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/order-confirmation/:code" element={<OrderConfirmation />} />
                      <Route path="/my-orders" element={<MyOrders />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/admin" element={<AdminDashboard />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
                <CartDrawer />
              </WishlistProvider>
            </CartProvider>
          </OrderProvider>
        </ProductProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
