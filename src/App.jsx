import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
import { ProductProvider } from "./context/ProductContext";
import "./app.css";
import "./i18n.css";
import { I18nProvider } from "./i18n/I18nProvider";

// Providers
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";

// Store components
import TopBar from "./components/landing/components/TopBar";
import MainNavbar from "./components/landing/components/MainNavbar";
import Footer from "./components/landing/components/Footer";
import CartDrawer from "./components/cart/CartDrawer";

// Store pages
import Home from "./pages/home/Home";
import Product from "./pages/home/Product";
import ProductDetails from "./pages/home/ProductDetails";
import Categories from "./pages/home/Categories";
import NewArrivals from "./pages/home/NewArrivals";
import Offers from "./pages/home/Offers";
import Checkout from "./pages/home/Checkout";
import Search from "./pages/home/Search";
import Products from "./pages/home/Products";
import About from "./pages/home/About";
import Shipping from "./pages/home/Shipping";
import TrackOrder from "./pages/home/TrackOrder";
import Returns from "./pages/home/Returns";
import Privacy from "./pages/home/Privacy";
import NotFound from "./pages/NotFound";
import Favorites from "./pages/home/Favorites";
import Account from "./pages/home/Account";

// Admin
import AdminAuth from "./pages/admin/AdminAuth";
import AdminProtectedRoute from "./routes/AdminProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AddProduct from "./pages/admin/AddProduct";
import ProductsAdmin from "./pages/admin/Products";
import ShippingSiteng from "./pages/admin/Shipping";
import DashboardAdmin from "./pages/home/AdminDashboard";
import OrdersPage from "./pages/admin/OrdersPage";
import NewsletterAdmin from "./pages/admin/NewsletterAdmin";
import AdminProductPreview from "./pages/admin/AdminProductPreview";
import CategoriesManagement from "./pages/admin/CategoriesManagement";




export default function App() {
  return (
    <CartProvider>
      <WishlistProvider>
      <AdminAuthProvider>
        <ProductProvider>
        <BrowserRouter>
          <I18nProvider>
          <AppContent />

          <Toaster
            position="top-right"
            reverseOrder={false}
          />
          </I18nProvider>
        </BrowserRouter>
        </ProductProvider>
      </AdminAuthProvider>
      </WishlistProvider>
    </CartProvider>
  );
}

function AppContent() {
  const location = useLocation();

  const isAdminRoute =
    location.pathname.startsWith("/admin");

  return (
    <div className={isAdminRoute ? "app-shell admin-shell" : "app-shell store-shell"}>
      {/* ================================
          STORE HEADER
          يظهر فقط خارج Admin
      ================================= */}

      {!isAdminRoute && (
        <>
          <TopBar />
          <MainNavbar />
        </>
      )}

      {/* ================================
          ROUTES
      ================================= */}

      <Routes>

        {/* ================================
            ADMIN ROUTES
        ================================= */}

        <Route
          path="/admin/auth"
          element={<AdminAuth />}
        />
        

        
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />
        </Route>
       
        <Route element={<AdminProtectedRoute />}>
  <Route
    path="/admin/products/add"
    element={<AddProduct />}
  />
</Route>
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/products"
            element={<ProductsAdmin />}
          />
        </Route>
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/categories"
            element={<CategoriesManagement />}
          />
        </Route>
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/shipping"
            element={<ShippingSiteng />}
          />
        </Route>
       <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/AdminDashboard"
            element={<DashboardAdmin />}
          />
        </Route>
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/ordersPage"
            element={<OrdersPage />}
          />
        </Route>
 

        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin/newsletter"
            element={<NewsletterAdmin />}
          />
        </Route>
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/product-preview/:id"
            element={<AdminProductPreview />}
          />
        </Route>

        {/* ================================
            STORE ROUTES
        ================================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/products"
          element={<Products />}
        />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/account" element={<Account />} />

        <Route
          path="/categories"
          element={<Categories />}
        />

        <Route
          path="/new-arrivals"
          element={<NewArrivals />}
        />

        <Route
          path="/offers"
          element={<Offers />}
        />

        <Route
          path="/products/:slug"
          element={<ProductDetails />}
        />
        

        <Route
          path="/search"
          element={<Search />}
        />

        <Route
          path="/product"
          element={<Product />}
        />

        <Route
          path="/checkout"
          element={<Checkout />}
        />
        <Route path="/track-order" element={<TrackOrder />} />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/shipping"
          element={<Shipping />}
        />

        <Route
          path="/returns"
          element={<Returns />}
        />

        <Route
          path="/privacy"
          element={<Privacy />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

      {/* ================================
          STORE FOOTER
          يظهر فقط خارج Admin
      ================================= */}

      {!isAdminRoute && (
        <>
          <Footer />
          <CartDrawer />
        </>
      )}
    </div>
  );
}