
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  RefreshCw,
  CalendarDays,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Circle,
  Copy,
  Star,
  X,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusInfo = {
  PENDING: {
    label: "Menunggu Pembayaran",
    style: "bg-yellow-100 text-yellow-700",
  },
  PAID: {
    label: "Sudah Dibayar",
    style: "bg-blue-100 text-blue-700",
  },
  PROCESSING: {
    label: "Sedang Diproses",
    style: "bg-indigo-100 text-indigo-700",
  },
  SHIPPED: {
    label: "Sedang Dikirim",
    style: "bg-purple-100 text-purple-700",
  },
  COMPLETED: {
    label: "Selesai",
    style: "bg-green-100 text-green-700",
  },
  CANCELLED: {
    label: "Dibatalkan",
    style: "bg-red-100 text-red-700",
  },
};

const paymentLabels = {
  BANK_TRANSFER: "Bank Transfer",
  E_WALLET: "E-Wallet",
  COD: "Cash on Delivery (COD)",
};

const shipmentStatusLabels = {
  PREPARING: "Pesanan sedang disiapkan",
  PACKED: "Pesanan sudah dikemas",
  SHIPPED: "Pesanan telah dikirim",
  IN_TRANSIT: "Pesanan dalam perjalanan",
  DELIVERED: "Pesanan telah diterima",
};

export default function Orders() {
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const [reviewModal, setReviewModal] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const [ordersRes, reviewsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/reviews/my").catch(() => ({ data: { reviews: [] } })),
      ]);

      const data = ordersRes.data;
      const orderData =
        data.orders ||
        data.data?.orders ||
        data.data ||
        [];

      setOrders(Array.isArray(orderData) ? orderData : []);
      setMyReviews(reviewsRes.data?.reviews || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil riwayat pesanan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get("/orders"),
      api.get("/reviews/my").catch(() => ({ data: { reviews: [] } })),
    ])
      .then(([ordersRes, reviewsRes]) => {
        if (!active) return;
        const data = ordersRes.data;
        const orderData =
          data.orders ||
          data.data?.orders ||
          data.data ||
          [];
        setOrders(Array.isArray(orderData) ? orderData : []);
        setMyReviews(reviewsRes.data?.reviews || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil riwayat pesanan."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const reviewByOrderProduct = useMemo(() => {
    const map = {};
    for (const review of myReviews) {
      map[`${review.orderId}-${review.productId}`] = review;
    }
    return map;
  }, [myReviews]);

  const openReviewModal = (orderId, item) => {
    setReviewModal({
      orderId,
      productId: item.productId,
      productName: item.productName || item.name || "Produk",
    });
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;

    try {
      setSubmittingReview(true);
      setReviewError("");
      setReviewSuccess("");

      await api.post("/reviews", {
        orderId: reviewModal.orderId,
        productId: reviewModal.productId,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });

      setReviewSuccess(
        `Ulasan untuk ${reviewModal.productName} berhasil dikirim!`
      );
      setReviewModal(null);

      const reviewsRes = await api.get("/reviews/my");
      setMyReviews(reviewsRes.data?.reviews || []);
    } catch (err) {
      setReviewError(
        err.response?.data?.message || "Gagal mengirim ulasan."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const getOrderTotal = (order) => {
    return (
      order.totalPrice ??
      order.totalAmount ??
      order.total ??
      order.payment?.amount ??
      0
    );
  };

  const getOrderItems = (order) => {
    return order.items || order.orderItems || [];
  };

  const copyTrackingNumber = async (trackingNumber, orderId) => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setCopiedId(orderId);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      alert("Gagal menyalin nomor resi.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Memuat riwayat pesanan...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Pesanan Saya
            </h1>
            <p className="mt-2 text-gray-500">
              Lihat riwayat dan status pesanan TechMart kamu.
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

        {/* Checkout Success */}
        {location.state?.checkoutSuccess && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-700">
              Pesanan berhasil dibuat!
            </p>
            <p className="mt-1 text-sm text-green-600">
              {location.state.message ||
                "Silakan periksa informasi pesanan kamu."}
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {reviewSuccess && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {reviewSuccess}
          </div>
        )}

        {/* Empty Orders */}
        {!error && orders.length === 0 ? (
          <div className="rounded-xl border bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingBag
              size={60}
              className="mx-auto mb-5 text-gray-300"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Belum Ada Pesanan
            </h2>

            <p className="mt-2 text-gray-500">
              Pesanan yang kamu buat akan muncul di halaman ini.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <ShoppingBag size={18} />
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const status =
                statusInfo[order.status] || {
                  label: order.status || "Tidak diketahui",
                  style: "bg-gray-100 text-gray-700",
                };

              const items = getOrderItems(order);
              const payment = order.payment || {};
              const shipment = order.shipment || null;

              const paymentMethod =
                payment.method || order.paymentMethod;

              const paymentStatus = payment.status || "-";

              const canPay =
                order.status === "PENDING" &&
                paymentMethod !== "COD" &&
                paymentStatus !== "PAID";

              const shipmentHistories = shipment?.histories
                ? [...shipment.histories].sort(
                    (a, b) =>
                      new Date(a.createdAt) -
                      new Date(b.createdAt)
                  )
                : [];

              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-xl border bg-white shadow-sm"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-gray-50 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-5">
                      <div>
                        <p className="text-xs text-gray-500">
                          Nomor Pesanan
                        </p>
                        <p className="font-semibold text-gray-900">
                          #{order.orderNumber || order.id}
                        </p>
                      </div>

                      <div>
                        <p className="flex items-center gap-1 text-xs text-gray-500">
                          <CalendarDays size={13} />
                          Tanggal Pesanan
                        </p>
                        <p className="text-sm font-medium text-gray-800">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status.style}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="space-y-5 p-6">
                    {/* Products */}
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                        <Package size={18} />
                        Produk Pesanan
                      </h3>

                      {items.length > 0 ? (
                        <div className="space-y-3">
                          {items.map((item, index) => {
                            const product = item.product || item;

                            const name =
                              item.productName ||
                              item.name ||
                              product.name ||
                              "Produk";

                            const quantity = item.quantity || 1;

                            const price =
                              item.price ??
                              product.price ??
                              0;

                            const existingReview =
                              reviewByOrderProduct[
                                `${order.id}-${item.productId}`
                              ];

                            return (
                              <div
                                key={item.id || index}
                                className="rounded-lg bg-gray-50 p-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div>
                                    <p className="font-medium text-gray-800">
                                      {name}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                      {quantity} x {formatRupiah(price)}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <p className="font-semibold text-gray-800">
                                      {formatRupiah(
                                        item.subtotal ??
                                          Number(price) * Number(quantity)
                                      )}
                                    </p>

                                    {order.status === "COMPLETED" &&
                                      !existingReview && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            openReviewModal(order.id, item)
                                          }
                                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                                        >
                                          <Star size={14} />
                                          Beri Ulasan
                                        </button>
                                      )}
                                  </div>
                                </div>

                                {existingReview && (
                                  <div className="mt-2 border-t border-gray-200 pt-2 text-xs text-gray-600">
                                    <div className="flex items-center gap-1">
                                      <span className="font-medium text-gray-700">
                                        Ulasan Anda:
                                      </span>
                                      {Array.from({ length: 5 }, (_, idx) => (
                                        <Star
                                          key={idx}
                                          size={13}
                                          className={
                                            idx < existingReview.rating
                                              ? "fill-yellow-400 text-yellow-400"
                                              : "text-gray-300"
                                          }
                                        />
                                      ))}
                                    </div>
                                    {existingReview.comment && (
                                      <p className="mt-1 italic text-gray-500">
                                        &ldquo;{existingReview.comment}&rdquo;
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">
                          Detail produk tidak tersedia.
                        </p>
                      )}
                    </div>

                    {/* Shipment Tracking */}
                    {shipment && (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5">
                        <div className="mb-4 flex items-center gap-2">
                          <Truck
                            className="text-blue-600"
                            size={21}
                          />
                          <h3 className="font-bold text-gray-900">
                            Informasi Pengiriman
                          </h3>
                        </div>

                        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-gray-500">
                              Nomor Resi
                            </p>

                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <p className="font-bold text-blue-700">
                                {shipment.trackingNumber}
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  copyTrackingNumber(
                                    shipment.trackingNumber,
                                    order.id
                                  )
                                }
                                className="rounded-md border border-blue-200 bg-white p-1.5 text-blue-600 hover:bg-blue-100"
                                title="Salin nomor resi"
                              >
                                {copiedId === order.id ? (
                                  <CheckCircle2 size={14} />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>

                              {copiedId === order.id && (
                                <span className="text-xs text-green-600">
                                  Berhasil disalin
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <p className="text-xs text-gray-500">
                              Kurir Pengiriman
                            </p>
                            <p className="mt-1 font-semibold text-gray-800">
                              {shipment.courier || "Belum ditentukan"}
                            </p>
                          </div>
                        </div>

                        {/* Current Shipment Status */}
                        <div className="mb-5 rounded-lg bg-white p-3">
                          <p className="text-xs text-gray-500">
                            Status Pengiriman
                          </p>

                          <p className="mt-1 font-semibold text-blue-700">
                            {shipmentStatusLabels[shipment.status] ||
                              shipment.status}
                          </p>

                          {shipment.shippedAt && (
                            <p className="mt-1 text-xs text-gray-500">
                              Tanggal pengiriman:{" "}
                              {formatDateTime(shipment.shippedAt)}
                            </p>
                          )}

                          {shipment.deliveredAt && (
                            <p className="mt-1 text-xs text-gray-500">
                              Tanggal diterima:{" "}
                              {formatDateTime(shipment.deliveredAt)}
                            </p>
                          )}
                        </div>

                        {/* Shipment History */}
                        <div>
                          <h4 className="mb-4 text-sm font-bold text-gray-800">
                            Riwayat Pengiriman
                          </h4>

                          {shipmentHistories.length > 0 ? (
                            <div className="space-y-4">
                              {shipmentHistories.map(
                                (history, index) => {
                                  const isLatest =
                                    index ===
                                    shipmentHistories.length - 1;

                                  return (
                                    <div
                                      key={history.id}
                                      className="flex gap-3"
                                    >
                                      <div className="mt-0.5">
                                        {isLatest ? (
                                          <CheckCircle2
                                            size={20}
                                            className="text-green-600"
                                          />
                                        ) : (
                                          <Circle
                                            size={20}
                                            className="text-gray-300"
                                          />
                                        )}
                                      </div>

                                      <div>
                                        <p className="text-sm font-semibold text-gray-800">
                                          {shipmentStatusLabels[
                                            history.status
                                          ] || history.status}
                                        </p>

                                        {history.note && (
                                          <p className="mt-1 text-xs text-gray-600">
                                            {history.note}
                                          </p>
                                        )}

                                        <p className="mt-1 text-xs text-gray-400">
                                          {formatDateTime(
                                            history.createdAt
                                          )}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                }
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">
                              Belum ada riwayat pengiriman.
                            </p>
                          )}
                        </div>

                        <p className="mt-4 border-t border-blue-100 pt-3 text-xs text-gray-500">
                          Informasi pengiriman diperbarui oleh admin
                          TechMart. Pelacakan ini menggunakan sistem
                          internal TechMart, bukan lokasi kurir secara
                          real-time.
                        </p>
                      </div>
                    )}

                    {/* Address and Payment */}
                    <div className="grid grid-cols-1 gap-4 border-t pt-5 md:grid-cols-2">
                      <div>
                        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
                          <MapPin size={16} />
                          Alamat Pengiriman
                        </p>
                        <p className="text-sm leading-relaxed text-gray-600">
                          {order.shippingAddress || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
                          <CreditCard size={16} />
                          Pembayaran
                        </p>
                        <p className="text-sm text-gray-600">
                          {paymentLabels[paymentMethod] ||
                            paymentMethod ||
                            "-"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Status pembayaran: {paymentStatus}
                        </p>
                      </div>
                    </div>

                    {/* Order Total and Payment Button */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
                      <div>
                        <p className="text-sm text-gray-500">
                          Total Pesanan
                        </p>
                        <p className="text-xl font-bold text-blue-600">
                          {formatRupiah(getOrderTotal(order))}
                        </p>
                      </div>

                      {canPay && (
                        <Link
                          to={`/payment/${order.id}`}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          <CreditCard size={17} />
                          Bayar Sekarang
                        </Link>
                      )}

                      {order.status === "PENDING" &&
                        paymentMethod === "COD" && (
                          <p className="text-xs text-yellow-700">
                            Pembayaran dilakukan saat pesanan diterima.
                          </p>
                        )}

                      {order.status === "PENDING" &&
                        paymentStatus === "PENDING" &&
                        !canPay &&
                        paymentMethod !== "COD" && (
                          <p className="text-xs text-yellow-700">
                            Pembayaran sedang menunggu konfirmasi admin.
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Ulasan Produk */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Beri Ulasan Produk
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {reviewModal.productName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 p-5">
              {reviewError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600">
                  {reviewError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={
                          star <= reviewRating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold text-gray-700">
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Komentar (opsional)
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Bagikan pengalaman kamu menggunakan produk ini..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submittingReview ? "Mengirim..." : "Kirim Ulasan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
