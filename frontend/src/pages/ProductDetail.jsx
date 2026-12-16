
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  Minus,
  Plus,
  Package,
  ShieldCheck,
  Star,
  MessageSquare,
} from "lucide-react";
import api from "../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
};

export default function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/reviews/product/${id}`).catch(() => ({
        data: { reviews: [], averageRating: 0, totalReviews: 0 },
      })),
    ])
      .then(([productRes, reviewRes]) => {
        if (!active) return;

        const data = productRes.data;
        setProduct(data.product || data.data || data);

        const revData = reviewRes.data || {};
        setReviews(revData.reviews || []);
        setAverageRating(Number(revData.averageRating || 0));
        setTotalReviews(Number(revData.totalReviews || 0));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Gagal mengambil detail produk:", err);
        setError(
          err.response?.data?.message || "Detail produk gagal dimuat."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!localStorage.getItem("token")) {
      setError("Silakan login terlebih dahulu untuk menambahkan produk.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setMessage("");

      await api.post("/cart/items", {
        productId: product.id,
        quantity,
      });

      setMessage("Produk berhasil ditambahkan ke keranjang!");
    } catch (err) {
      console.error("Gagal menambahkan ke keranjang:", err);
      setError(
        err.response?.data?.message ||
        "Produk gagal ditambahkan ke keranjang."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="py-32 text-center text-gray-500">
        Memuat detail produk...
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/products" className="mt-5 inline-block font-semibold text-blue-600">
          Kembali ke Produk
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const stock = Number(product.stock) || 0;
  const imageUrl = getImageUrl(product.image);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to="/products"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Kembali ke Produk
        </Link>

        <div className="grid gap-10 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
          <div className="flex min-h-80 items-center justify-center rounded-xl bg-gray-50 p-6">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.name}
                className="max-h-96 w-full object-contain"
              />
            ) : (
              <Package size={100} className="text-gray-300" />
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="font-semibold text-blue-600">
              {product.category?.name || "Komponen PC"}
            </p>

            <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              {product.name}
            </h1>

            {product.brand && (
              <p className="mt-3 text-sm text-gray-500">
                Brand: {product.brand}
              </p>
            )}

            <p className="mt-6 text-3xl font-extrabold text-blue-700">
              {formatPrice(product.price)}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Package size={18} className="text-gray-500" />
                <span className={stock > 0 ? "text-green-600" : "text-red-600"}>
                  {stock > 0 ? `${stock} tersedia` : "Stok habis"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-gray-600">
                <Star
                  size={17}
                  className="fill-yellow-400 text-yellow-400"
                />
                <span className="font-semibold text-gray-900">
                  {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
                </span>
                <span className="text-gray-400">
                  ({totalReviews} ulasan)
                </span>
              </div>
            </div>

            <div className="mt-7 border-t pt-6">
              <h2 className="mb-3 font-semibold text-gray-900">
                Deskripsi Produk
              </h2>
              <p className="whitespace-pre-line leading-7 text-gray-600">
                {product.description || "Belum ada deskripsi untuk produk ini."}
              </p>
            </div>

            {stock > 0 && (
              <div className="mt-7">
                <label className="mb-3 block text-sm font-semibold text-gray-700">
                  Jumlah Produk
                </label>

                <div className="flex w-fit items-center overflow-hidden rounded-lg border">
                  <button
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={quantity <= 1}
                    className="p-3 hover:bg-gray-100 disabled:opacity-40"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="min-w-12 text-center font-semibold">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity((current) => Math.min(stock, current + 1))
                    }
                    disabled={quantity >= stock}
                    className="p-3 hover:bg-gray-100 disabled:opacity-40"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {message && (
              <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            <button
              onClick={handleAddToCart}
              disabled={stock <= 0 || adding}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              <ShoppingCart size={20} />
              {adding
                ? "Menambahkan..."
                : stock > 0
                  ? "Tambah ke Keranjang"
                  : "Stok Habis"}
            </button>

            <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
              <ShieldCheck size={18} className="text-green-600" />
              Belanja komponen PC di TechMart
            </div>
          </div>
        </div>

        {/* Ulasan Produk */}
        <section className="mt-10 rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <MessageSquare size={21} className="text-blue-600" />
                Ulasan Pelanggan
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Penilaian dari pembeli yang telah menyelesaikan pesanan.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
              <Star
                size={24}
                className="fill-yellow-400 text-yellow-400"
              />
              <div>
                <p className="text-xl font-bold text-gray-900">
                  {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
                  <span className="text-sm font-normal text-gray-400">
                    {" "}
                    / 5.0
                  </span>
                </p>
                <p className="text-xs text-gray-500">
                  {totalReviews} ulasan
                </p>
              </div>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="py-12 text-center">
              <MessageSquare
                size={40}
                className="mx-auto mb-3 text-gray-300"
              />
              <p className="font-medium text-gray-700">
                Belum ada ulasan
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Jadilah pembeli pertama yang memberikan ulasan untuk produk ini.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {(review.user?.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {review.user?.name || "Pelanggan"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, idx) => (
                        <Star
                          key={idx}
                          size={15}
                          className={
                            idx < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  {review.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-gray-700">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
