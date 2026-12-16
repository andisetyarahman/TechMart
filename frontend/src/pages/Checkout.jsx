
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  ShoppingBag,
  LoaderCircle,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

export default function Checkout() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");
        const cart = response.data.cart;

        setItems(cart?.items || []);
        setTotalPrice(Number(cart?.totalPrice || 0));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data keranjang."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");

    if (!shippingAddress.trim()) {
      setError("Alamat pengiriman wajib diisi.");
      return;
    }

    if (items.length === 0) {
      setError("Keranjang belanja masih kosong.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/orders/checkout", {
        shippingAddress: shippingAddress.trim(),
      });

      const order =
        response.data.order ||
        response.data.data?.order ||
        response.data.data;

      if (!order?.id) {
        throw new Error("ID pesanan tidak ditemukan.");
      }

      navigate(`/payment/${order.id}`, {
        state: {
          checkoutSuccess: true,
          order,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Checkout gagal. Silakan coba kembali."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Memuat data checkout...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <ShoppingBag size={60} className="mb-5 text-gray-300" />

        <h2 className="text-xl font-bold text-gray-800">
          Keranjang masih kosong
        </h2>

        <p className="mt-2 text-gray-500">
          Tambahkan produk terlebih dahulu sebelum checkout.
        </p>

        <Link
          to="/products"
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Lihat Produk
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <Link
          to="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Kembali ke Keranjang
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Checkout
          </h1>
          <p className="mt-2 text-gray-500">
            Periksa pesanan dan lengkapi alamat pengirimanmu.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleCheckout}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Alamat Pengiriman */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Alamat Pengiriman
                    </h2>
                    <p className="text-sm text-gray-500">
                      Masukkan alamat lengkap penerima.
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="shippingAddress"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Alamat Lengkap
                </label>

                <textarea
                  id="shippingAddress"
                  value={shippingAddress}
                  onChange={(e) =>
                    setShippingAddress(e.target.value)
                  }
                  rows={4}
                  required
                  placeholder="Nama penerima, nomor telepon, jalan, nomor rumah, kecamatan, kota, dan provinsi..."
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Informasi Pembayaran */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <CreditCard size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Pembayaran
                    </h2>
                    <p className="text-sm text-gray-500">
                      Pilihan metode pembayaran tersedia setelah
                      pesanan dibuat.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
                  <ShieldCheck
                    size={22}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <div>
                    <p className="font-semibold text-gray-800">
                      Pembayaran aman dan praktis
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Pilih metode pembayaran yang tersedia pada
                      halaman berikutnya. Pembayaran akan diproses
                      secara otomatis.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Ringkasan Pesanan */}
            <div>
              <div className="sticky top-24 rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Ringkasan Pesanan
                </h2>

                <div className="mt-5 max-h-72 space-y-4 overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-medium text-gray-800">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.quantity} x{" "}
                          {formatRupiah(item.price)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-gray-800">
                        {formatRupiah(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-3 border-t pt-5">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Total Produk</span>
                    <span>
                      {items.reduce(
                        (sum, item) =>
                          sum + Number(item.quantity),
                        0
                      )}{" "}
                      item
                    </span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatRupiah(totalPrice)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Ongkos Kirim</span>
                    <span className="text-gray-400">
                      Belum dihitung
                    </span>
                  </div>

                  <div className="flex justify-between border-t pt-4 text-base font-bold">
                    <span>Total Pembayaran</span>
                    <span className="text-blue-600">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Membuat Pesanan...
                    </>
                  ) : (
                    "Buat Pesanan"
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-gray-400">
                  Pastikan alamat dan pesanan sudah benar sebelum
                  melanjutkan.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
