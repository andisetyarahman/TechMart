import { useEffect, useMemo, useState } from "react";
import {
  Tags,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Package,
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  name: "",
  slug: "",
  description: "",
};

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");
      setCategories(response.data?.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data kategori. Periksa koneksi backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get("/categories")
      .then((response) => {
        if (!active) return;
        setCategories(response.data?.categories || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data kategori. Periksa koneksi backend."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return categories;

    return categories.filter((category) =>
      [category.name, category.slug, category.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword))
    );
  }, [categories, search]);

  const totalLinkedProducts = useMemo(
    () =>
      categories.reduce(
        (sum, category) => sum + Number(category._count?.products || 0),
        0
      ),
    [categories]
  );

  const resetForm = () => {
    setForm(initialForm);
    setEditingCategory(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setError("");
    setSuccess("");
    setForm(initialForm);
    setEditingCategory(null);
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setError("");
    setSuccess("");
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && !editingCategory
        ? {
            slug: value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }
        : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.slug.trim()) {
      setError("Nama dan slug kategori wajib diisi.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || null,
      };

      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, payload);
        setSuccess("Kategori berhasil diperbarui.");
      } else {
        await api.post("/categories", payload);
        setSuccess("Kategori berhasil ditambahkan.");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal menyimpan kategori. Periksa kembali data yang dimasukkan."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus kategori "${category.name}"?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/categories/${category.id}`);
      setSuccess("Kategori berhasil dihapus.");
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menghapus kategori."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Manajemen Kategori
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola kategori produk yang tersedia di TechMart.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={19} />
            Tambah Kategori
          </button>
        </div>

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

        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Tags size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Kategori</p>
                <p className="text-2xl font-bold text-gray-900">
                  {categories.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Package size={23} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Produk Terkait</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalLinkedProducts}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau slug kategori..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={fetchCategories}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Memuat data kategori...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-16 text-center">
              <Tags className="mx-auto mb-3 text-gray-300" size={42} />
              <p className="font-medium text-gray-700">
                Kategori tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Coba kata kunci lain atau tambahkan kategori baru.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-3 py-4 font-medium">Nama Kategori</th>
                    <th className="px-3 py-4 font-medium">Slug</th>
                    <th className="px-3 py-4 font-medium">Deskripsi</th>
                    <th className="px-3 py-4 font-medium">Jumlah Produk</th>
                    <th className="px-3 py-4 text-right font-medium">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map((category) => {
                    const productCount = category._count?.products || 0;

                    return (
                      <tr
                        key={category.id}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="px-3 py-4 font-semibold text-gray-800">
                          {category.name}
                        </td>

                        <td className="px-3 py-4">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                            {category.slug}
                          </span>
                        </td>

                        <td className="px-3 py-4 text-gray-600">
                          {category.description || "-"}
                        </td>

                        <td className="px-3 py-4">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            {productCount} Produk
                          </span>
                        </td>

                        <td className="px-3 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(category)}
                              title="Edit kategori"
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(category)}
                              title={
                                productCount > 0
                                  ? "Kategori masih memiliki produk"
                                  : "Hapus kategori"
                              }
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingCategory ? "Edit Kategori" : "Tambah Kategori"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Lengkapi informasi kategori TechMart.
                </p>
              </div>

              <button
                onClick={resetForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nama Kategori *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Contoh: Cooling & Fan"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Slug *
                </label>
                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="cooling-fan"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Deskripsi singkat kategori..."
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-gray-200 px-5 py-3 font-medium text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingCategory
                      ? "Simpan Perubahan"
                      : "Tambah Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
