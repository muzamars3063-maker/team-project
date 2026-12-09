import { Link, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import Home from './pages/Home/index.jsx'
import Search from './pages/Search/index.jsx'
import Products from './pages/Products/index.jsx'
import Category from './pages/Category/index.jsx'
import Product from './pages/Product/index.jsx'
import Cart from './pages/Cart/index.jsx'
import Checkout from './pages/Checkout/index.jsx'
import Auth from './pages/Auth/index.jsx'
import Profile from './pages/Profile/index.jsx'
import Wishlist from './pages/Wishlist/index.jsx'
import About from './pages/About/index.jsx'
import Landing from './pages/Landing/index.jsx'
import Contact from './pages/Contact/index.jsx'

import Dashboard from './admin/Dashboard/index.jsx'
import Subscribers from './admin/Subscribers/index.jsx'
import Categories from './admin/Categories/index.jsx'
import AdminProducts from './admin/Products/index.jsx'
import Reviews from './admin/Reviews/index.jsx'
import Orders from './admin/Orders/index.jsx'
import Users from './admin/Users/index.jsx'
import Messages from './admin/Messages/index.jsx'
import Settings from './admin/Settings/index.jsx'

function NotFound() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center">
      <p className="text-6xl font-bold text-slate-300">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Sahifa topilmadi</h1>
      <p className="mt-2 text-slate-500">Kechirasiz, siz izlagan sahifa mavjud emas.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-[#2A254B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3b3469]"
      >
        Bosh sahifaga qaytish
      </Link>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="products" element={<Products />} />
        <Route path="category/:slug" element={<Category />} />
        <Route path="product/:id" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="auth" element={<Auth />} />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="about" element={<About />} />
        <Route path="landing" element={<Landing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="subscribers" element={<Subscribers />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="orders" element={<Orders />} />
        <Route path="users" element={<Users />} />
        <Route path="messages" element={<Messages />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
