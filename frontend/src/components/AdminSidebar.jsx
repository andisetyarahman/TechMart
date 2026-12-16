
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Tags,
  Users,
  Store,
  LogOut,
  CreditCard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Manajemen Pesanan",
      path: "/admin/orders",
      icon: ClipboardList,
    },
    {
      label: "Produk",
      path: "/admin/products",
      icon: Package,
    },
    {
      label: "Kategori",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Pelanggan",
      path: "/admin/customers",
      icon: Users,
    },
    {
      label: "Pembayaran",
      path: "/admin/payments",
      icon: CreditCard,
    }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-slate-900 text-white">
      <div className="border-b border-slate-700 px-6 py-6">
        <div className="flex items-center gap-2">
          <Store size={27} className="text-blue-400" />
          <span className="text-2xl font-bold">
            TechMart
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Administrator Panel
        </p>
      </div>

      <div className="border-b border-slate-700 px-6 py-5">
        <p className="text-xs text-slate-400">
          Login sebagai
        </p>
        <p className="mt-1 font-semibold">
          {user?.name || "Administrator"}
        </p>
        <span className="mt-2 inline-block rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300">
          ADMIN
        </span>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Menu Utama
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}
