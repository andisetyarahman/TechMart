
import { useEffect, useState } from "react";
import {
  RefreshCw,
  ClipboardList,
  Search,
  X,
  Eye,
  Save,
  Truck,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PAID: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-indigo-100 text-indigo-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const statusLabels = {
  PENDING: "Menunggu Pembayaran",
  PAID: "Sudah Dibayar",
  PROCESSING: "Sedang Diproses",
  SHIPPED: "Sedang Dikirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [courierInput, setCourierInput] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [success, setSuccess] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders");
      const data = response.data;

      const orderData =
        data.orders ||
        data.data?.orders ||
        data.data ||
        [];

      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil daftar pesanan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/admin/orders")
      .then((response) => {
        if (!active) return;
        const data = response.data;
        const orderData =
          data.orders ||
          data.data?.orders ||
          data.data ||
          [];
        setOrders(Array.isArray(orderData) ? orderData : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil daftar pesanan."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setSavingId(orderId);
      setError("");
      setSuccess("");

      const payload =
        status === "SHIPPED" && courierInput.trim()
          ? { status, courier: courierInput.trim() }
          : { status };

      const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        payload
      );

      const updatedOrder = response.data?.order;

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? updatedOrder || { ...order, status }
            : order
        )
      );

      setSelectedOrder((current) =>
        current?.id === orderId
          ? updatedOrder || { ...current, status }
          : current
      );

      if (status === "SHIPPED") {
        setCourierInput("");
      }

      setSuccess("Status pesanan berhasil diperbarui.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memperbarui status pesanan."
      );
    } finally {
      setSavingId(null);
    }
  };

  const openDetail = async (order) => {
    try {
      setError("");
      setCourierInput("");

      const response = await api.get(
        `/admin/orders/${order.id}`
      );

      const data = response.data;
      const detail =
        data.order ||
        data.data?.order ||
        data.data ||
        data;

      setSelectedOrder(detail);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil detail pesanan."
      );
    }
  };

  const filteredOrders = orders.filter((order) => {
    const search = keyword.toLowerCase();

    return (
      String(order.orderNumber || order.id)
        .toLowerCase()
        .includes(search) ||
      (order.user?.name || order.customerName || "")
        .toLowerCase()
        .includes(search) ||
      (order.user?.email || order.email || "")
        .toLowerCase()
        .includes(search)
    );
  });

  const getItems = (order) =>
    order.items || order.orderItems || [];

  const getPaymentMethod = (order) =>
    order.payment?.method || order.paymentMethod || "-";

  const getPaymentStatus = (order) =>
    order.payment?.status || "-";

  const availableStatuses = (currentStatus) => {
    const transitions = {
      PENDING: ["CANCELLED"],
      PAID: ["PROCESSING"],
      PROCESSING: ["SHIPPED"],
      SHIPPED: ["COMPLETED"],
      COMPLETED: [],
      CANCELLED: [],
    };

    return transitions[currentStatus] || [];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Manajemen Pesanan
            </h1>
            <p className="mt-2 text-gray-500">
              Kelola pesanan dan status transaksi pelanggan TechMart.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <ClipboardList size={23} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Pesanan</p>
              <p className="text-2xl font-bold text-gray-900">
                {orders.length}
              </p>
            </div>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nomor pesanan atau pelanggan..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Memuat daftar pesanan...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardList
                size={48}
                className="mx-auto mb-3 text-gray-300"
              />
              <p className="font-semibold text-gray-700">
                Pesanan tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Belum ada pesanan atau pencarian tidak cocok.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Nomor Pesanan</th>
                    <th className="px-5 py-4">Pelanggan</th>
                    <th className="px-5 py-4">Tanggal</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Pembayaran</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold text-gray-900">
                        #{order.orderNumber || order.id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {order.user?.name ||
                            order.customerName ||
                            "-"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.user?.email || order.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {formatRupiah(order.totalPrice)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        <p>{getPaymentMethod(order)}</p>
                        <p className="text-xs text-gray-400">
                          {getPaymentStatus(order)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {statusLabels[order.status] ||
                            order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => openDetail(order)}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b p-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Detail Pesanan
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    #{selectedOrder.orderNumber || selectedOrder.id}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Pelanggan</p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {selectedOrder.user?.name ||
                        selectedOrder.customerName ||
                        "-"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedOrder.user?.email ||
                        selectedOrder.email ||
                        ""}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Tanggal Pesanan
                    </p>
                    <p className="mt-1 font-medium text-gray-800">
                      {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-xs text-gray-500">
                    Alamat Pengiriman
                  </p>
                  <p className="text-sm text-gray-800">
                    {selectedOrder.shippingAddress || "-"}
                  </p>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-gray-800">
                    Produk Pesanan
                  </p>

                  <div className="space-y-2">
                    {getItems(selectedOrder).map((item, index) => {
                      const product = item.product || item;
                      const name =
                        item.productName ||
                        item.name ||
                        product.name ||
                        "Produk";

                      const price =
                        item.price ?? product.price ?? 0;

                      return (
                        <div
                          key={item.id || index}
                          className="flex justify-between gap-3 rounded-lg bg-gray-50 p-3"
                        >
                          <div>
                            <p className="font-medium text-gray-800">
                              {name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.quantity || 1} x{" "}
                              {formatRupiah(price)}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-800">
                            {formatRupiah(
                              item.subtotal ??
                                Number(price) *
                                  Number(item.quantity || 1)
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-gray-500">
                      Metode Pembayaran
                    </span>
                    <span className="text-sm font-medium text-gray-800">
                      {getPaymentMethod(selectedOrder)}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between gap-3">
                    <span className="text-sm text-gray-500">
                      Status Pembayaran
                    </span>
                    <span className="text-sm font-medium text-gray-800">
                      {getPaymentStatus(selectedOrder)}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between border-t pt-3">
                    <span className="font-semibold text-gray-700">
                      Total Pesanan
                    </span>
                    <span className="text-lg font-bold text-blue-600">
                      {formatRupiah(selectedOrder.totalPrice)}
                    </span>
                  </div>
                </div>

                {selectedOrder.shipment && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                    <div className="mb-2 flex items-center gap-2 font-semibold text-gray-800">
                      <Truck size={18} className="text-blue-600" />
                      Informasi Pengiriman
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                      <div>
                        <span className="text-xs text-gray-500">Nomor Resi</span>
                        <p className="font-bold text-blue-700">
                          {selectedOrder.shipment.trackingNumber}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Kurir</span>
                        <p className="font-medium text-gray-800">
                          {selectedOrder.shipment.courier || "Belum ditentukan"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Ubah Status Pesanan
                  </label>

                  {selectedOrder.status === "PROCESSING" && (
                    <div className="mb-3">
                      <input
                        type="text"
                        value={courierInput}
                        onChange={(e) => setCourierInput(e.target.value)}
                        placeholder="Nama kurir pengiriman (opsional, contoh: JNE / J&T)"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  )}

                  {availableStatuses(selectedOrder.status).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {availableStatuses(selectedOrder.status).map(
                        (status) => (
                          <button
                            key={status}
                            disabled={savingId === selectedOrder.id}
                            onClick={() =>
                              updateStatus(selectedOrder.id, status)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            <Save size={15} />
                            {savingId === selectedOrder.id
                              ? "Menyimpan..."
                              : statusLabels[status]}
                          </button>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Status pesanan ini sudah final dan tidak dapat diubah.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
