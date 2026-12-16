
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Users,
  ShoppingCart,
  Tags,
  CreditCard,
  ClipboardList,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PAID: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-indigo-100 text-indigo-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setDashboard(response.data.dashboard || response.data.data || response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data dashboard admin."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadDashboard();
  };

  useEffect(() => {
    let active = true;

    api
      .get("/admin/dashboard")
      .then((response) => {
        if (!active) return;
        setDashboard(
          response.data.dashboard || response.data.data || response.data
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data dashboard admin."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Memuat dashboard admin...</p>
      </div>
    );
  }

  const statistics = dashboard?.statistics || dashboard || {};

  const stats = [
    {
      title: "Total Produk",
      value: statistics.totalProducts ?? 0,
      icon: Package,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Pelanggan",
      value: statistics.totalCustomers ?? 0,
      icon: Users,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Pesanan",
      value: statistics.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Kategori",
      value: statistics.totalCategories ?? 0,
      icon: Tags,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const recentOrders = dashboard?.latestOrders || dashboard?.recentOrders || [];

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Admin
            </h1>
            <p className="mt-2 text-gray-500">
              Kelola dan pantau aktivitas toko TechMart.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{item.title}</p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                      {item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={25} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 text-green-600">
                <CreditCard size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Pendapatan</p>
                <h2 className="text-2xl font-bold text-gray-900">
                  {formatRupiah(
                    statistics.totalRevenue ??
                      statistics.revenue ??
                      0
                  )}
                </h2>
              </div>
            </div>
          </div>

          <Link
            to="/admin/orders"
            className="flex items-center justify-between rounded-xl border bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <ClipboardList size={24} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">
                  Manajemen Pesanan
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Lihat dan kelola pesanan pelanggan.
                </p>
              </div>
            </div>
            <ArrowRight className="text-gray-400" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Pesanan Terbaru
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Daftar pesanan yang baru masuk.
              </p>
            </div>

            <Link
              to="/admin/orders"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Lihat Semua
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">
              Belum ada pesanan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Pesanan</th>
                    <th className="px-6 py-4">Pelanggan</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        #{order.orderNumber || order.id}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {order.user?.name ||
                          order.customerName ||
                          "-"}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {formatRupiah(order.totalPrice)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
