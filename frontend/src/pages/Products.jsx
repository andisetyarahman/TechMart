
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (price) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(price));

const getImageUrl = (image) => {
  if (!image) return "https://placehold.co/600x600?text=TechMart";
  if (image.startsWith("http")) return image;
  return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 12;

  // Mengambil kategori secara terpisah
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const data = response.data;
        setCategories(
          data.categories || data.data || data || []
        );
      } catch (err) {
        console.error("Gagal mengambil kategori:", err);
      }
    };

    fetchCategories();
  }, []);

  // Mengambil produk berdasarkan filter
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/products", {
          params: {
            page,
            limit: pageSize,
            search: search.trim() || undefined,
            categoryId: categoryId || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
          },
        });

        const data = response.data;

        setProducts(data.products || data.data || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalProducts(data.pagination?.total || 0);
      } catch (err) {
        console.error("Gagal mengambil produk:", err);
        setError(
          err.response?.data?.message ||
          "Produk gagal dimuat. Pastikan backend berjalan."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, search, categoryId, minPrice, maxPrice, sort]);

  const resetFilters = () => {
    setSearch("");
    setCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-sm font-medium text-blue-200">
            TECHMART STORE
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Temukan Perangkat Impianmu
          </h1>

          <p className="mt-3 max-w-xl text-sm text-blue-100 md:text-base">
            Berbagai pilihan komponen PC dan perangkat elektronik
            untuk kebutuhan gaming, pekerjaan, dan produktivitas.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Search */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Cari nama produk atau merek..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            onClick={resetFilters}
            className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
          >
            Reset Filter
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Sidebar Filter */}
          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-6 flex items-center gap-2">
              <SlidersHorizontal size={20} className="text-blue-600" />
              <h2 className="text-lg font-bold">Filter Produk</h2>
            </div>

            {/* Kategori */}
            <div className="mb-7">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Kategori
              </h3>

              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Semua Kategori</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Harga */}
            <div className="mb-7">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Rentang Harga
              </h3>

              <div className="space-y-3">
                <input
                  type="number"
                  min="0"
                  placeholder="Harga minimum"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Harga maksimum"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Sorting */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Urutkan Produk
              </h3>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="newest">Produk Terbaru</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="name_asc">Nama A-Z</option>
              </select>
            </div>
          </aside>

          {/* Daftar Produk */}
          <section className="lg:col-span-3">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Semua Produk
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {totalProducts} produk tersedia
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl border bg-white p-4"
                  >
                    <div className="aspect-square rounded-xl bg-gray-200" />
                    <div className="mt-4 h-4 rounded bg-gray-200" />
                    <div className="mt-3 h-4 w-2/3 rounded bg-gray-200" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center">
                <PackageSearch
                  size={48}
                  className="mx-auto mb-4 text-gray-300"
                />
                <h3 className="text-lg font-bold text-gray-800">
                  Produk tidak ditemukan
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Coba gunakan kata kunci atau filter lainnya.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <article
                      key={product.id}
                      className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <Link
                        to={`/products/${product.id}`}
                        className="block"
                      >
                        <div className="relative aspect-square overflow-hidden bg-gray-100 p-5">
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/600x600?text=No+Image";
                            }}
                            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                          />

                          <span className="absolute left-3 top-3 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            {product.category?.name || "Produk"}
                          </span>
                        </div>

                        <div className="p-4">
                          <p className="mb-2 text-xs font-medium text-gray-400">
                            {product.brand || "TechMart"}
                          </p>

                          <h3 className="line-clamp-2 min-h-12 font-semibold text-gray-800 transition group-hover:text-blue-600">
                            {product.name}
                          </h3>

                          <p className="mt-3 text-lg font-bold text-blue-700">
                            {formatRupiah(product.price)}
                          </p>

                          <p className="mt-2 text-xs text-gray-500">
                            Stok: {product.stock}
                          </p>
                        </div>
                      </Link>

                      <div className="px-4 pb-4">
                        <Link
                          to={`/products/${product.id}`}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          <ShoppingCart size={17} />
                          Lihat Detail
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((number) => (
                    <button
                      key={number}
                      onClick={() => setPage(number)}
                      className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
                        page === number
                          ? "bg-blue-600 text-white"
                          : "border bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {number}
                    </button>
                  ))}

                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
