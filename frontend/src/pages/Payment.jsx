
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  ShieldCheck,
  Package,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

export default function Payment() {
  const { orderId } = useParams();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [info, setInfo] = useState("");

  // Mengambil informasi pembayaran terbaru
  const fetchPayment = useCallback(async () => {
    try {
      const response = await api.get(`/payments/${orderId}`);
      const latestPayment = response.data.payment;

      setPayment(latestPayment);
      setError("");

      return latestPayment;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil informasi pembayaran."
      );
      return null;
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;

    const loadPayment = async () => {
      try {
        const response = await api.get(`/payments/${orderId}`);

        if (active) {
          setPayment(response.data.payment);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Gagal mengambil informasi pembayaran."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPayment();

    return () => {
      active = false;
    };
  }, [orderId]);

  // Memeriksa status pembayaran setelah popup ditutup
  const refreshPaymentStatus = async () => {
    for (let i = 0; i < 5; i++) {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const latestPayment = await fetchPayment();

      if (latestPayment?.status === "PAID") {
        setSuccess("Pembayaran berhasil! Pesanan kamu sudah dibayar.");
        setInfo("");
        return;
      }

      if (latestPayment?.status === "FAILED") {
        setInfo(
          "Pembayaran belum berhasil. Silakan coba kembali."
        );
        return;
      }
    }

    setInfo(
      "Status pembayaran sedang diperbarui. Silakan periksa kembali beberapa saat lagi."
    );
  };

  // Membuka halaman pembayaran
  const handlePayment = async () => {
    try {
      setPaying(true);
      setError("");
      setSuccess("");
      setInfo("");

      if (!window.snap) {
        throw new Error(
          "Layanan pembayaran belum tersedia. Periksa kembali konfigurasi Snap.js."
        );
      }

      const response = await api.post(
        `/payments/midtrans/${orderId}`
      );

      const snapToken = response.data.token;

      if (!snapToken) {
        throw new Error("Token pembayaran tidak ditemukan.");
      }

      window.snap.pay(snapToken, {
        onSuccess: async () => {
          setSuccess(
            "Pembayaran berhasil dikirim. Sedang memperbarui status pesanan..."
          );
          setInfo("");
          await refreshPaymentStatus();
          setPaying(false);
        },

        onPending: async () => {
          setInfo(
            "Pembayaran belum selesai. Silakan selesaikan instruksi pembayaran yang tersedia."
          );

          await fetchPayment();
          setPaying(false);
        },

        onError: () => {
          setError(
            "Pembayaran gagal diproses. Silakan coba kembali."
          );
          setPaying(false);
        },

        onClose: async () => {
          setInfo(
            "Halaman pembayaran ditutup. Kamu masih bisa melanjutkan pembayaran pesanan ini."
          );

          await fetchPayment();
          setPaying(false);
        },
      });
    } catch (err) {
      console.error("PAYMENT ERROR:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Gagal membuka halaman pembayaran."
      );

      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Memuat informasi pembayaran...
        </p>
      </div>
    );
  }

  if (error && !payment) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle
            size={40}
            className="mx-auto mb-3 text-red-500"
          />

          <h2 className="font-bold text-red-700">
            Informasi pembayaran tidak tersedia
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <Link
            to="/orders"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Kembali ke Pesanan
          </Link>
        </div>
      </div>
    );
  }

  if (!payment) return null;

  const order = payment.order || {};

  const isPaid = payment.status === "PAID";
  const isFailed = payment.status === "FAILED";
  const isCancelled = order.status === "CANCELLED";

  const canPay =
    !isPaid &&
    !isCancelled &&
    order.status !== "COMPLETED";

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-3xl px-6">

        {/* Kembali */}
        <Link
          to="/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Kembali ke Pesanan
        </Link>

        {/* Judul */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Pembayaran
          </h1>

          <p className="mt-2 text-gray-500">
            Selesaikan pembayaran untuk memproses pesanan kamu.
          </p>
        </div>

        {/* Notifikasi */}
        {success && (
          <div className="mb-5 flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={20} className="shrink-0" />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}

        {info && (
          <div className="mb-5 flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
            <Clock size={20} className="shrink-0" />
            {info}
          </div>
        )}

        {/* Ringkasan pesanan */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Package size={24} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Ringkasan Pesanan
              </h2>

              <p className="text-sm text-gray-500">
                Pesanan #{order.orderNumber || order.id || orderId}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4 border-t pt-5">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Nomor Pesanan
              </span>

              <span className="text-right font-medium text-gray-800">
                {order.orderNumber || order.id || orderId}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Status Pesanan
              </span>

              <span className="font-semibold text-gray-800">
                {order.status || "-"}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">
                Status Pembayaran
              </span>

              <span
                className={`font-semibold ${
                  isPaid
                    ? "text-green-600"
                    : isFailed
                    ? "text-red-600"
                    : "text-yellow-600"
                }`}
              >
                {payment.status}
              </span>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between gap-4">
                <span className="font-semibold text-gray-700">
                  Total Pembayaran
                </span>

                <span className="text-2xl font-bold text-blue-600">
                  {formatRupiah(order.totalPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Pembayaran berhasil */}
        {isPaid && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-6">
            <CheckCircle
              size={38}
              className="mb-3 text-green-600"
            />

            <h2 className="font-bold text-green-800">
              Pembayaran Berhasil
            </h2>

            <p className="mt-2 text-sm text-green-700">
              Pembayaran kamu sudah diterima. Pesanan akan diproses oleh admin.
            </p>
          </div>
        )}

        {/* Pesanan dibatalkan */}
        {isCancelled && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
            <AlertCircle
              size={38}
              className="mb-3 text-red-600"
            />

            <h2 className="font-bold text-red-800">
              Pesanan Dibatalkan
            </h2>

            <p className="mt-2 text-sm text-red-700">
              Pesanan ini sudah dibatalkan dan tidak dapat dibayar.
            </p>
          </div>
        )}

        {/* Pilihan pembayaran */}
        {canPay && (
          <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <CreditCard size={24} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Metode Pembayaran
                </h2>

                <p className="text-sm text-gray-500">
                  Pilih metode pembayaran yang tersedia.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <ShieldCheck
                size={23}
                className="shrink-0 text-green-600"
              />

              <div>
                <p className="font-semibold text-gray-800">
                  Pembayaran Aman
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Tersedia berbagai pilihan pembayaran seperti transfer bank, e-wallet, dan metode lainnya sesuai ketersediaan.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  Total yang harus dibayar
                </span>

                <span className="font-bold text-gray-900">
                  {formatRupiah(order.totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={paying}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CreditCard size={19} />

              {paying
                ? "Memproses Pembayaran..."
                : isFailed
                ? "Coba Bayar Kembali"
                : "Lanjutkan Pembayaran"}
            </button>

            <p className="mt-3 text-center text-xs text-gray-400">
              Pembayaran diproses secara aman melalui layanan pembayaran.
            </p>
          </div>
        )}

        {/* Navigasi */}
        <Link
          to="/orders"
          className="mt-6 inline-flex w-full justify-center rounded-lg border bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
        >
          Lihat Pesanan Saya
        </Link>
      </div>
    </div>
  );
}
