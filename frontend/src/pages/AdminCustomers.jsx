
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  ShoppingBag,
  Eye,
  X,
  UserRound,
} from "lucide-react";
import api from "../services/api";

const getCustomers = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.customers)) return data.customers;
  if (Array.isArray(data?.data?.customers)) return data.data.customers;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/customers");
      setCustomers(getCustomers(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal mengambil data pelanggan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/admin/customers")
      .then((response) => {
        if (!active) return;
        setCustomers(getCustomers(response.data));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data pelanggan."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return customers.filter((customer) => {
      const name = customer.name || "";
      const email = customer.email || "";

      return (
        name.toLowerCase().includes(keyword) ||
        email.toLowerCase().includes(keyword)
      );
    });
  }, [customers, search]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getOrderCount = (customer) => {
    return customer._count?.orders ?? customer.orders?.length ?? 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Manajemen Pelanggan
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Lihat dan pantau data pelanggan TechMart.
            </p>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Refresh Data
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Pelanggan</p>
                <p className="text-2xl font-bold text-gray-900">
                  {customers.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <ShoppingBag size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Pesanan</p>
                <p className="text-2xl font-bold text-gray-900">
                  {customers.reduce(
                    (total, customer) => total + getOrderCount(customer),
                    0
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Customer Table */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-gray-900">
                Daftar Pelanggan
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Data akun customer yang terdaftar.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau email..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Memuat data pelanggan...
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto mb-3 text-gray-300" size={42} />
              <p className="font-medium text-gray-700">
                Pelanggan tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Coba kata kunci pencarian yang lain.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-3 py-4 font-medium">Pelanggan</th>
                    <th className="px-3 py-4 font-medium">Email</th>
                    <th className="px-3 py-4 font-medium">Bergabung</th>
                    <th className="px-3 py-4 font-medium">Total Pesanan</th>
                    <th className="px-3 py-4 text-right font-medium">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-gray-50 hover:bg-gray-50"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                            {(customer.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">
                              {customer.name || "Tanpa Nama"}
                            </p>
                            <p className="text-xs text-gray-400">
                              ID: {customer.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <Mail size={15} className="text-gray-400" />
                          {customer.email}
                        </div>
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={15}
                            className="text-gray-400"
                          />
                          {formatDate(customer.createdAt)}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {getOrderCount(customer)} Pesanan
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                          >
                            <Eye size={15} />
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && (
            <p className="mt-4 text-xs text-gray-400">
              Menampilkan {filteredCustomers.length} dari {customers.length} pelanggan.
            </p>
          )}
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Detail Pelanggan
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi akun customer TechMart.
                </p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <UserRound size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {selectedCustomer.name || "Tanpa Nama"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Total Pesanan</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {getOrderCount(selectedCustomer)}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Role Akun</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {selectedCustomer.role || "CUSTOMER"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500">
                  ID Pelanggan
                </p>
                <p className="mt-1 text-sm text-gray-800">
                  {selectedCustomer.id}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500">
                  Tanggal Bergabung
                </p>
                <p className="mt-1 text-sm text-gray-800">
                  {formatDate(selectedCustomer.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
