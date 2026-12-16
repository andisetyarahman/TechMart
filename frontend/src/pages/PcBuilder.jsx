import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Cpu,
  Monitor,
  HardDrive,
  MemoryStick,
  CircuitBoard,
  Zap,
  Box,
  Wrench,
  Plus,
  Trash2,
  ShoppingCart,
  RefreshCw,
  Search,
  X,
  Minus,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
} from "lucide-react";
import api from "../services/api";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
};

const getComponentIcon = (name = "") => {
  const lower = name.toLowerCase();
  if (lower.includes("processor") || lower.includes("cpu")) return Cpu;
  if (lower.includes("vga") || lower.includes("gpu") || lower.includes("motherboard")) {
    return CircuitBoard;
  }
  if (lower.includes("ram") || lower.includes("memory")) return MemoryStick;
  if (lower.includes("storage") || lower.includes("ssd") || lower.includes("hdd")) {
    return HardDrive;
  }
  if (lower.includes("power") || lower.includes("psu")) return Zap;
  if (lower.includes("casing") || lower.includes("case")) return Box;
  if (lower.includes("monitor")) return Monitor;
  return Wrench;
};

export default function PcBuilder() {
  const navigate = useNavigate();

  const [componentTypes, setComponentTypes] = useState([]);
  const [builds, setBuilds] = useState([]);
  const [selectedBuildId, setSelectedBuildId] = useState(null);
  const [activeBuild, setActiveBuild] = useState(null);
  const [activeTotalPrice, setActiveTotalPrice] = useState(0);

  const [newBuildName, setNewBuildName] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [creatingBuild, setCreatingBuild] = useState(false);
  const [savingSlotId, setSavingSlotId] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal pilih komponen
  const [pickerType, setPickerType] = useState(null);
  const [pickerProducts, setPickerProducts] = useState([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");

  const fetchBuildDetail = useCallback(async (buildId) => {
    if (!buildId) {
      setActiveBuild(null);
      setActiveTotalPrice(0);
      return;
    }

    try {
      setLoadingDetail(true);
      const response = await api.get(`/pc-builder/builds/${buildId}`);
      setActiveBuild(response.data.build || null);
      setActiveTotalPrice(Number(response.data.totalPrice || 0));
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil detail rakitan."
      );
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const fetchInitialData = useCallback(
    async (preferredBuildId = null) => {
      try {
        setLoading(true);
        setError("");

        const [typesRes, buildsRes] = await Promise.all([
          api.get("/pc-builder/component-types"),
          api.get("/pc-builder/builds"),
        ]);

        const types = typesRes.data.componentTypes || [];
        const userBuilds = buildsRes.data.builds || [];

        setComponentTypes(types);
        setBuilds(userBuilds);

        const targetId =
          preferredBuildId &&
          userBuilds.some((build) => build.id === preferredBuildId)
            ? preferredBuildId
            : userBuilds[0]?.id || null;

        setSelectedBuildId(targetId);

        if (targetId) {
          const detailRes = await api.get(`/pc-builder/builds/${targetId}`);
          setActiveBuild(detailRes.data.build || null);
          setActiveTotalPrice(Number(detailRes.data.totalPrice || 0));
        } else {
          setActiveBuild(null);
          setActiveTotalPrice(0);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Gagal memuat data PC Builder. Pastikan backend berjalan."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get("/pc-builder/component-types"),
      api.get("/pc-builder/builds"),
    ])
      .then(async ([typesRes, buildsRes]) => {
        if (!active) return;

        const types = typesRes.data.componentTypes || [];
        const userBuilds = buildsRes.data.builds || [];

        setComponentTypes(types);
        setBuilds(userBuilds);

        const firstId = userBuilds[0]?.id || null;
        setSelectedBuildId(firstId);

        if (firstId) {
          const detailRes = await api.get(`/pc-builder/builds/${firstId}`);
          if (!active) return;
          setActiveBuild(detailRes.data.build || null);
          setActiveTotalPrice(Number(detailRes.data.totalPrice || 0));
        } else {
          setActiveBuild(null);
          setActiveTotalPrice(0);
        }

        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Gagal memuat data PC Builder. Pastikan backend berjalan."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSelectBuild = async (buildId) => {
    setError("");
    setSuccess("");
    setSelectedBuildId(buildId);
    await fetchBuildDetail(buildId);
  };

  const handleCreateBuild = async (e) => {
    e.preventDefault();
    const trimmed = newBuildName.trim();
    if (!trimmed) {
      setError("Nama rakitan wajib diisi.");
      return;
    }

    try {
      setCreatingBuild(true);
      setError("");
      setSuccess("");

      const response = await api.post("/pc-builder/builds", {
        name: trimmed,
      });

      const created = response.data.build;
      setNewBuildName("");
      setSuccess(`Rakitan "${created.name}" berhasil dibuat.`);
      await fetchInitialData(created.id);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal membuat rakitan baru."
      );
    } finally {
      setCreatingBuild(false);
    }
  };

  const handleDeleteBuild = async (build) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus rakitan "${build.name}"?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/pc-builder/builds/${build.id}`);
      setSuccess(`Rakitan "${build.name}" berhasil dihapus.`);

      const nextBuild = builds.find((item) => item.id !== build.id);
      await fetchInitialData(nextBuild?.id || null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menghapus rakitan."
      );
    }
  };

  const openComponentPicker = async (componentType) => {
    if (!selectedBuildId) {
      setError("Buat atau pilih rakitan terlebih dahulu.");
      return;
    }

    setPickerType(componentType);
    setPickerSearch("");
    setPickerProducts([]);
    setError("");

    try {
      setPickerLoading(true);
      const response = await api.get(
        `/pc-builder/components/${componentType.id}/products`
      );
      setPickerProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memuat daftar produk komponen."
      );
      setPickerType(null);
    } finally {
      setPickerLoading(false);
    }
  };

  const handlePickProduct = async (product) => {
    if (!selectedBuildId || !pickerType) return;

    try {
      setSavingSlotId(pickerType.id);
      setError("");
      setSuccess("");

      await api.put(
        `/pc-builder/builds/${selectedBuildId}/items/${pickerType.id}`,
        {
          productId: product.id,
          quantity: 1,
        }
      );

      setPickerType(null);
      await fetchInitialData(selectedBuildId);
      setSuccess(`${product.name} ditambahkan ke slot ${pickerType.name}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memilih komponen untuk rakitan."
      );
    } finally {
      setSavingSlotId(null);
    }
  };

  const handleUpdateItemQuantity = async (item, newQuantity) => {
    if (!selectedBuildId || newQuantity < 1) return;

    if (newQuantity > Number(item.product?.stock || 0)) {
      setError("Jumlah melebihi stok produk yang tersedia.");
      return;
    }

    try {
      setSavingSlotId(item.componentTypeId);
      setError("");
      setSuccess("");

      await api.put(
        `/pc-builder/builds/${selectedBuildId}/items/${item.componentTypeId}`,
        {
          productId: item.productId,
          quantity: newQuantity,
        }
      );

      await fetchInitialData(selectedBuildId);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memperbarui jumlah komponen."
      );
    } finally {
      setSavingSlotId(null);
    }
  };

  const handleRemoveSlotItem = async (componentType) => {
    if (!selectedBuildId) return;

    try {
      setSavingSlotId(componentType.id);
      setError("");
      setSuccess("");

      await api.delete(
        `/pc-builder/builds/${selectedBuildId}/items/${componentType.id}`
      );

      await fetchInitialData(selectedBuildId);
      setSuccess(`Komponen ${componentType.name} dihapus dari rakitan.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal menghapus komponen dari rakitan."
      );
    } finally {
      setSavingSlotId(null);
    }
  };

  const handleAddBuildToCart = async () => {
    const buildItems = activeBuild?.items || [];
    if (buildItems.length === 0) {
      setError("Pilih minimal satu komponen terlebih dahulu.");
      return;
    }

    try {
      setAddingToCart(true);
      setError("");
      setSuccess("");

      let addedCount = 0;
      const failedItems = [];

      for (const item of buildItems) {
        try {
          await api.post("/cart/items", {
            productId: item.productId,
            quantity: item.quantity,
          });
          addedCount++;
        } catch (err) {
          failedItems.push(
            `${item.product?.name || "Produk"}: ${
              err.response?.data?.message || "gagal ditambahkan"
            }`
          );
        }
      }

      if (failedItems.length > 0) {
        setError(
          `Sebagian komponen gagal masuk keranjang (${failedItems.join("; ")}).`
        );
      }

      if (addedCount > 0) {
        setSuccess(
          `${addedCount} komponen dari "${activeBuild.name}" berhasil ditambahkan ke keranjang.`
        );
      }
    } finally {
      setAddingToCart(false);
    }
  };

  const itemByTypeId = useMemo(() => {
    const map = {};
    for (const item of activeBuild?.items || []) {
      map[item.componentTypeId] = item;
    }
    return map;
  }, [activeBuild]);

  const filteredPickerProducts = useMemo(() => {
    const keyword = pickerSearch.trim().toLowerCase();
    if (!keyword) return pickerProducts;

    return pickerProducts.filter((product) =>
      [product.name, product.brand, product.description]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(keyword))
    );
  }, [pickerProducts, pickerSearch]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Memuat PC Builder...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 px-6 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-200">
              TECHMART PC BUILDER
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">
              Rakit PC Impianmu
            </h1>
            <p className="mt-3 max-w-xl text-sm text-blue-100 md:text-base">
              Pilih komponen dari setiap kategori, pantau estimasi total harga,
              dan masukkan seluruh rakitan ke keranjang sekaligus.
            </p>
          </div>

          <button
            onClick={() => fetchInitialData(selectedBuildId)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={19} className="shrink-0" />
              <span>{success}</span>
            </div>
            <Link
              to="/cart"
              className="font-semibold text-green-800 underline hover:text-green-900"
            >
              Lihat Keranjang
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Daftar Rakitan & Ringkasan */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Buat Rakitan Baru */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <Layers size={20} className="text-blue-600" />
                Rakitan Saya
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Buat atau pilih daftar rakitan untuk mulai memilih komponen.
              </p>

              <form onSubmit={handleCreateBuild} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newBuildName}
                  onChange={(e) => setNewBuildName(e.target.value)}
                  placeholder="Nama rakitan baru..."
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={creatingBuild}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  <Plus size={17} />
                  {creatingBuild ? "..." : "Buat"}
                </button>
              </form>

              <div className="mt-5 space-y-2">
                {builds.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
                    Belum ada rakitan. Buat rakitan pertamamu di atas.
                  </p>
                ) : (
                  builds.map((build) => {
                    const isSelected = build.id === selectedBuildId;
                    const buildTotal = (build.items || []).reduce(
                      (sum, item) =>
                        sum + Number(item.product?.price || 0) * item.quantity,
                      0
                    );

                    return (
                      <div
                        key={build.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/60"
                            : "border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectBuild(build.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate font-semibold text-gray-900">
                            {build.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {build.items?.length || 0} /{" "}
                            {componentTypes.length} komponen ·{" "}
                            {formatRupiah(buildTotal)}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBuild(build)}
                          title="Hapus rakitan"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Ringkasan Rakitan Aktif */}
            {activeBuild && (
              <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Ringkasan Rakitan
                </h2>
                <p className="mt-1 text-sm font-medium text-blue-600">
                  {activeBuild.name}
                </p>

                <div className="mt-5 space-y-3 border-t pt-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Komponen Terpilih</span>
                    <span className="font-semibold text-gray-900">
                      {activeBuild.items?.length || 0} / {componentTypes.length}
                    </span>
                  </div>

                  <div className="flex justify-between border-t pt-4 text-base font-bold">
                    <span>Estimasi Total</span>
                    <span className="text-blue-700">
                      {formatRupiah(activeTotalPrice)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddBuildToCart}
                  disabled={
                    addingToCart || (activeBuild.items?.length || 0) === 0
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingCart size={18} />
                  {addingToCart
                    ? "Menambahkan..."
                    : "Masukkan Semua ke Keranjang"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="mt-3 w-full rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Buka Keranjang
                </button>
              </div>
            )}
          </aside>

          {/* Slot Komponen Rakitan */}
          <section className="lg:col-span-8">
            {!activeBuild ? (
              <div className="rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
                <Wrench size={54} className="mx-auto mb-4 text-gray-300" />
                <h2 className="text-xl font-bold text-gray-800">
                  Belum Ada Rakitan Dipilih
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Buat rakitan baru di panel kiri untuk mulai memilih komponen
                  PC impianmu.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {activeBuild.name}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Pilih atau ganti komponen pada setiap slot di bawah ini.
                    </p>
                  </div>
                  {loadingDetail && (
                    <span className="text-xs text-blue-600">
                      Memperbarui...
                    </span>
                  )}
                </div>

                {componentTypes.map((type) => {
                  const Icon = getComponentIcon(type.name);
                  const selectedItem = itemByTypeId[type.id];
                  const product = selectedItem?.product;
                  const isSaving = savingSlotId === type.id;

                  return (
                    <div
                      key={type.id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Icon size={24} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                              {type.name}
                            </p>

                            {product ? (
                              <div className="mt-1 flex items-center gap-3">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                                  {getImageUrl(product.image) ? (
                                    <img
                                      src={getImageUrl(product.image)}
                                      alt={product.name}
                                      className="h-full w-full object-contain"
                                    />
                                  ) : (
                                    <Package
                                      size={22}
                                      className="text-gray-400"
                                    />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <Link
                                    to={`/products/${product.id}`}
                                    className="font-bold text-gray-900 hover:text-blue-600"
                                  >
                                    {product.name}
                                  </Link>
                                  <p className="text-xs text-gray-500">
                                    {product.brand || "TechMart"} · Stok:{" "}
                                    {product.stock}
                                  </p>
                                  <p className="mt-1 text-sm font-bold text-blue-700">
                                    {formatRupiah(product.price)}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <p className="mt-1 text-sm text-gray-400">
                                Belum ada {type.name} dipilih
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                          {selectedItem && (
                            <div className="flex items-center rounded-lg border">
                              <button
                                type="button"
                                disabled={
                                  selectedItem.quantity <= 1 || isSaving
                                }
                                onClick={() =>
                                  handleUpdateItemQuantity(
                                    selectedItem,
                                    selectedItem.quantity - 1
                                  )
                                }
                                className="p-2 hover:bg-gray-100 disabled:opacity-40"
                              >
                                <Minus size={15} />
                              </button>
                              <span className="min-w-8 text-center text-sm font-semibold">
                                {selectedItem.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  selectedItem.quantity >=
                                    Number(product?.stock || 0) || isSaving
                                }
                                onClick={() =>
                                  handleUpdateItemQuantity(
                                    selectedItem,
                                    selectedItem.quantity + 1
                                  )
                                }
                                className="p-2 hover:bg-gray-100 disabled:opacity-40"
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => openComponentPicker(type)}
                            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                          >
                            {product ? "Ganti" : "Pilih Komponen"}
                          </button>

                          {selectedItem && (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleRemoveSlotItem(type)}
                              title={`Hapus ${type.name}`}
                              className="rounded-xl border border-red-200 p-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal Pilih Komponen */}
      {pickerType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Pilih {pickerType.name}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Menampilkan komponen yang aktif dan memiliki stok tersedia.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerType(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="border-b px-5 py-3">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={`Cari ${pickerType.name}...`}
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {pickerLoading ? (
                <div className="py-12 text-center text-gray-500">
                  Memuat daftar {pickerType.name}...
                </div>
              ) : filteredPickerProducts.length === 0 ? (
                <div className="py-12 text-center text-gray-500">
                  Tidak ada produk {pickerType.name} yang cocok atau tersedia.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPickerProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                          {getImageUrl(product.image) ? (
                            <img
                              src={getImageUrl(product.image)}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Package size={24} className="text-gray-400" />
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-gray-900">
                            {product.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {product.brand || "TechMart"} · Stok:{" "}
                            {product.stock}
                          </p>
                          <p className="mt-1 font-bold text-blue-700">
                            {formatRupiah(product.price)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={savingSlotId === pickerType.id}
                        onClick={() => handlePickProduct(product)}
                        className="shrink-0 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                      >
                        Pilih
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
