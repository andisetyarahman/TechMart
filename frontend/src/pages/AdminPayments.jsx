
import { useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Eye,
  X,
  CheckCircle,
  XCircle,
  Clock,
  Image as ImageIcon,
} from "lucide-react";
import api from "../services/api";

const getPayments = (data) => {
  if (Array.isArray(data?.payments)) return data.payments;
  if (Array.isArray(data?.data?.payments)) return data.data.payments;
  if (Array.isArray(data)) return data;
  return [];
};

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
};

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "PAID":
      return "bg-green-50 text-green-700";
    case "FAILED":
      return "bg-red-50 text-red-700";
    case "PENDING":
      return "bg-yellow-50 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments/admin/all");

      setPayments(getPayments(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal mengambil data pembayaran."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/payments/admin/all")
      .then((response) => {
        if (!active) return;
        setPayments(getPayments(response.data));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data pembayaran."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredPayments =
    statusFilter === "ALL"
      ? payments
      : payments.filter((payment) => payment.status === statusFilter);

  const handleConfirm = async (payment) => {
    const confirmed = window.confirm(
      `Konfirmasi pembayaran pesanan ${payment.order?.orderNumber || payment.orderId}?`
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      await api.patch(
        `/payments/admin/${payment.id}/confirm`
      );

      setSuccess("Pembayaran berhasil dikonfirmasi.");
      setSelectedPayment(null);

      await fetchPayments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal mengonfirmasi pembayaran."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (payment) => {
    const reason = window.prompt(
      "Masukkan alasan penolakan pembayaran:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      await api.patch(
        `/payments/admin/${payment.id}/reject`,
        { reason: reason.trim() }
      );

      setSuccess("Pembayaran berhasil ditolak.");
      setSelectedPayment(null);

      await fetchPayments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal menolak pembayaran."
      );
    } finally {
      setProcessing(false);
    }
  };

  const pendingCount = payments.filter(
    (payment) => payment.status === "PENDING"
  ).length;

  const paidCount = payments.filter(
    (payment) => payment.status === "PAID"
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.status === "FAILED"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Verifikasi Pembayaran
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Periksa dan kelola pembayaran pesanan customer.
            </p>
          </div>

          <button
            onClick={fetchPayments}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Notification */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Summary */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <CreditCard size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Pembayaran</p>
                <p className="text-2xl font-bold text-gray-900">
                  {payments.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-yellow-50 p-3 text-yellow-600">
                <Clock size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Menunggu</p>
                <p className="text-2xl font-bold text-gray-900">
                  {pendingCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <CheckCircle size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Berhasil</p>
                <p className="text-2xl font-bold text-gray-900">
                  {paidCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <XCircle size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Ditolak / Gagal</p>
                <p className="text-2xl font-bold text-gray-900">
                  {failedCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment List */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-gray-900">
                Daftar Pembayaran
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Semua transaksi pembayaran TechMart.
              </p>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="ALL">Semua Status</option>
              <option value="PENDING">Menunggu</option>
              <option value="PAID">Berhasil</option>
              <option value="FAILED">Gagal / Ditolak</option>
            </select>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Memuat data pembayaran...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="py-16 text-center">
              <CreditCard
                className="mx-auto mb-3 text-gray-300"
                size={42}
              />
              <p className="font-medium text-gray-700">
                Belum ada pembayaran
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Data pembayaran akan muncul setelah customer melakukan checkout.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-3 py-4 font-medium">Pesanan</th>
                    <th className="px-3 py-4 font-medium">Metode</th>
                    <th className="px-3 py-4 font-medium">Total</th>
                    <th className="px-3 py-4 font-medium">Tanggal</th>
                    <th className="px-3 py-4 font-medium">Status</th>
                    <th className="px-3 py-4 text-right font-medium">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b border-gray-50 hover:bg-gray-50"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-gray-800">
                          {payment.order?.orderNumber ||
                            `Pesanan #${payment.orderId}`}
                        </p>
                        <p className="text-xs text-gray-400">
                          ID Pembayaran: {payment.id}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        {payment.method?.replaceAll("_", " ") || "-"}
                      </td>

                      <td className="px-3 py-4 font-semibold text-gray-800">
                        {formatRupiah(
                          payment.order?.totalPrice ?? payment.amount
                        )}
                      </td>

                      <td className="px-3 py-4 text-gray-500">
                        {formatDate(payment.createdAt)}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            payment.status
                          )}`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => setSelectedPayment(payment)}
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
        </div>
      </div>

      {/* Detail Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Detail Pembayaran
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi transaksi customer.
                </p>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Nomor Pesanan</p>
                <p className="mt-1 font-bold text-gray-900">
                  {selectedPayment.order?.orderNumber ||
                    `Pesanan #${selectedPayment.orderId}`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Metode Pembayaran</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedPayment.method?.replaceAll("_", " ") || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                      selectedPayment.status
                    )}`}
                  >
                    {selectedPayment.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Total Pembayaran</p>
                  <p className="mt-1 text-sm font-bold text-gray-900">
                    {formatRupiah(
                      selectedPayment.order?.totalPrice ??
                      selectedPayment.amount
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Tanggal Transaksi</p>
                  <p className="mt-1 text-sm text-gray-800">
                    {formatDate(selectedPayment.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-gray-800">
                  Bukti Pembayaran
                </p>

                {selectedPayment.proofImage ? (
                  <a
                    href={getImageUrl(selectedPayment.proofImage)}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-xl border border-gray-200"
                  >
                    <img
                      src={getImageUrl(selectedPayment.proofImage)}
                      alt="Bukti pembayaran customer"
                      className="max-h-80 w-full object-contain"
                    />
                  </a>
                ) : (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-200 py-8 text-gray-400">
                    <ImageIcon size={35} />
                    <p className="mt-2 text-sm">
                      Belum ada bukti pembayaran.
                    </p>
                  </div>
                )}
              </div>

              {selectedPayment.status === "PENDING" && (
                <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                  <button
                    onClick={() => handleReject(selectedPayment)}
                    disabled={processing}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 py-3 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <XCircle size={18} />
                    Tolak
                  </button>

                  <button
                    onClick={() => handleConfirm(selectedPayment)}
                    disabled={processing}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    <CheckCircle size={18} />
                    {processing ? "Memproses..." : "Konfirmasi"}
                  </button>
                </div>
              )}

              {selectedPayment.status !== "PENDING" && (
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="w-full rounded-xl bg-gray-100 py-3 font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Tutup
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
