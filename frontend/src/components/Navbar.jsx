
import { Link, NavLink } from "react-router-dom";
import { ShoppingCart, Cpu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  // Mengambil status login dari AuthContext
  const { user, isAuthenticated, logout } = useAuth();

  const linkStyle = ({ isActive }) =>
    `transition hover:text-blue-600 ${
      isActive ? "font-semibold text-blue-600" : "text-gray-600"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold text-blue-700"
        >
          <Cpu size={28} />
          TechMart
        </Link>

        {/* Navigasi */}
        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={linkStyle}>Home</NavLink>
          <NavLink to="/products" className={linkStyle}>Produk</NavLink>
          <NavLink to="/pc-builder" className={linkStyle}>PC Builder</NavLink>
          <NavLink to="/orders" className={linkStyle}>Pesanan</NavLink>
        </div>

        {/* Keranjang dan Login / Logout */}
        <div className="flex items-center gap-5">

          <Link
            to="/cart"
            className="text-gray-700 hover:text-blue-600"
          >
            <ShoppingCart size={22} />
          </Link>

          {/* Kondisi status login */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm font-medium text-gray-700 sm:block">
                Halo, {user?.name || "Pengguna"}
              </span>

              <button
                onClick={logout}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Login
            </Link>
          )}

        </div>
      </div>
    </nav>
  );
}
