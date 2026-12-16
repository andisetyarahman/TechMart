
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const getImageUrl = (image) => {
  if (!image) return null;

  if (image.startsWith("http")) return image;

  return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
};

export default function Cart() {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/cart");
      const cart = response.data.cart;

      setItems(cart?.items || []);
      setTotalItems(cart?.totalItems || 0);
      setTotalPrice(cart?.totalPrice || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data keranjang."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/cart")
      .then((response) => {
        if (!active) return;
        const cart = response.data.cart;
        setItems(cart?.items || []);
        setTotalItems(cart?.totalItems || 0);
        setTotalPrice(cart?.totalPrice || 0);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data keranjang."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    if (newQuantity > item.stock) {
      alert("Jumlah melebihi stok produk yang tersedia.");
      return;
    }

    try {
      setProcessingId(item.id);

      await api.patch(`/cart/items/${item.id}`, {
        quantity: newQuantity,
      });

      await fetchCart();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Gagal memperbarui jumlah produk."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const removeItem = async (itemId) => {
    if (!window.confirm("Hapus produk ini dari keranjang?")) return;

    try {
      setProcessingId(itemId);

      await api.delete(`/cart/items/${itemId}`);
      await fetchCart();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Gagal menghapus produk."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const clearCart = async () => {
    if (!window.confirm("Yakin ingin mengosongkan keranjang?")) return;

    try {
      await api.delete("/cart");
      setItems([]);
      setTotalItems(0);
      setTotalPrice(0);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Gagal mengosongkan keranjang."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Memuat keranjang belanja...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8">
          <Link
            to="/products"
            className="mb-4 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft size={17} />
            Lanjut Belanja
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">
            Keranjang Belanja
          </h1>

          <p className="mt-2 text-gray-500">
            Periksa kembali produk yang ingin kamu beli.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-xl border bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingBag
              size={60}
              className="mx-auto mb-5 text-gray-300"
            />

            <h2 className="text-xl font-semibold text-gray-800">
              Keranjang kamu masih kosong
            </h2>

            <p className="mt-2 text-gray-500">
              Yuk, cari komponen komputer yang kamu butuhkan.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              <ShoppingCart size={18} />
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-700">
                  {totalItems} produk dalam keranjang
                </p>

                <button
                  onClick={clearCart}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Kosongkan Keranjang
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-xl border bg-white p-5 shadow-sm sm:flex-row"
                >
                  <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 sm:w-28">
                    {getImageUrl(item.image) ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <ShoppingBag
                        size={35}
                        className="text-gray-300"
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.brand || item.category || "Komponen komputer"}
                      </p>

                      <p className="mt-2 font-semibold text-blue-600">
                        {formatRupiah(item.price)}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Stok tersedia: {item.stock}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center rounded-lg border">
                        <button
                          disabled={
                            item.quantity <= 1 ||
                            processingId === item.id
                          }
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity - 1
                            )
                          }
                          className="p-2 hover:bg-gray-100 disabled:opacity-40"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-10 text-center text-sm font-medium">
                          {item.quantity}
                        </span>

                        <button
                          disabled={
                            processingId === item.id ||
                            item.quantity >= item.stock
                          }
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity + 1
                            )
                          }
                          className="p-2 hover:bg-gray-100 disabled:opacity-40"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <p className="font-semibold text-gray-900">
                          {formatRupiah(item.subtotal)}
                        </p>

                        <button
                          disabled={processingId === item.id}
                          onClick={() => removeItem(item.id)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40"
                          title="Hapus produk"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="sticky top-24 rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Ringkasan Belanja
                </h2>

                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Produk</span>
                    <span>{totalItems} item</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatRupiah(totalPrice)}</span>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between text-base font-bold">
                      <span>Total Pembayaran</span>
                      <span className="text-blue-600">
                        {formatRupiah(totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate("/checkout")}
                  className="mt-7 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Lanjut ke Checkout
                </button>

                <p className="mt-3 text-center text-xs text-gray-400">
                  Ongkos kirim akan diperhitungkan pada tahap checkout.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
