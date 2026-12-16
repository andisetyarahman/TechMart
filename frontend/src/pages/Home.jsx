
import { Link } from "react-router-dom";
import {
  Cpu,
  Monitor,
  HardDrive,
  MemoryStick,
  CircuitBoard,
  Keyboard,
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  ShoppingBag,
  Zap,
} from "lucide-react";

const categories = [
  { name: "Processor", icon: Cpu },
  { name: "Graphics Card", icon: CircuitBoard },
  { name: "RAM", icon: MemoryStick },
  { name: "Storage", icon: HardDrive },
  { name: "Monitor", icon: Monitor },
  { name: "Accessories", icon: Keyboard },
];

const products = [
  {
    name: "Gaming Processor",
    category: "Processor",
    price: "Rp2.850.000",
    image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600",
  },
  {
    name: "Gaming Graphics Card",
    category: "Graphics Card",
    price: "Rp5.750.000",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600",
  },
  {
    name: "High Performance RAM",
    category: "Memory",
    price: "Rp1.250.000",
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=600",
  },
  {
    name: "Gaming Monitor",
    category: "Monitor",
    price: "Rp2.400.000",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600",
  },
];

export default function Home() {
  return (
    <div className="bg-white">

      {/* HERO */}
      <section className="overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
              <Zap size={16} />
              Your Technology Shopping Partner
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight md:text-6xl">
              Upgrade Your
              <span className="block text-blue-500">
                Tech Experience.
              </span>
            </h1>

            <p className="mt-6 max-w-lg leading-7 text-gray-300">
              Temukan berbagai komponen PC dan perangkat elektronik
              berkualitas untuk membangun setup impianmu bersama TechMart.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/products"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-7 py-3 font-semibold transition hover:bg-blue-700"
              >
                Belanja Sekarang
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/pc-builder"
                className="rounded-lg border border-gray-600 px-7 py-3 font-semibold transition hover:bg-white/10"
              >
                PC Builder
              </Link>
            </div>

            <div className="mt-12 flex gap-10">
              <div>
                <h3 className="text-2xl font-bold">Quality</h3>
                <p className="mt-1 text-sm text-gray-400">Produk pilihan</p>
              </div>
              <div>
                <h3 className="text-2xl font-bold">Secure</h3>
                <p className="mt-1 text-sm text-gray-400">Transaksi aman</p>
              </div>
              <div>
                <h3 className="text-2xl font-bold">Easy</h3>
                <p className="mt-1 text-sm text-gray-400">Belanja praktis</p>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center">
            <div className="absolute h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
            <img
              src="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=900"
              alt="PC Gaming Setup"
              className="relative w-full max-w-lg rounded-2xl object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* CATEGORY */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="font-semibold text-blue-600">OUR CATEGORIES</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Jelajahi Kategori
            </h2>
            <p className="mt-2 text-gray-500">
              Temukan komponen sesuai kebutuhanmu.
            </p>
          </div>

          <Link to="/products" className="hidden items-center gap-2 font-semibold text-blue-600 md:flex">
            Semua Produk <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                to="/products"
                key={category.name}
                className="group rounded-xl border border-gray-200 p-6 text-center transition hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Icon size={28} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-gray-800">
                  {category.name}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10">
            <p className="font-semibold text-blue-600">FEATURED PRODUCTS</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Produk Unggulan
            </h2>
            <p className="mt-2 text-gray-500">
              Pilihan komponen untuk melengkapi kebutuhan komputermu.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.name}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-52 items-center justify-center overflow-hidden bg-white p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain transition duration-300 hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-blue-600">
                    {product.category}
                  </p>
                  <h3 className="mt-2 font-bold text-gray-900">
                    {product.name}
                  </h3>
                  <p className="mt-3 text-lg font-bold text-blue-700">
                    {product.price}
                  </p>

                  <Link
                    to="/products"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
                  >
                    <ShoppingBag size={17} />
                    Lihat Produk
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-semibold text-blue-600">WHY TECHMART?</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Kenapa Belanja di TechMart?
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Transaksi Aman",
              description: "Sistem transaksi dirancang untuk memberikan pengalaman belanja yang aman.",
            },
            {
              icon: Truck,
              title: "Pengiriman Teratur",
              description: "Pantau status pesanan dan proses pengiriman produk.",
            },
            {
              icon: Headphones,
              title: "Dukungan Pelanggan",
              description: "Dapatkan bantuan untuk pertanyaan seputar produk dan pesanan.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Icon size={30} />
                </div>
                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PC BUILDER BANNER */}
      <section className="mx-auto mb-20 max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-8 rounded-2xl bg-blue-700 px-8 py-12 text-white md:flex-row md:px-14">
          <div>
            <p className="font-semibold text-blue-200">SPECIAL FEATURE</p>
            <h2 className="mt-3 text-3xl font-bold">
              Build Your Dream PC
            </h2>
            <p className="mt-3 max-w-xl text-blue-100">
              Rancang komputer sesuai kebutuhanmu dengan memilih komponen
              secara langsung melalui fitur PC Builder TechMart.
            </p>
          </div>

          <Link
            to="/pc-builder"
            className="shrink-0 rounded-lg bg-white px-7 py-3 font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Mulai Sekarang
          </Link>
        </div>
      </section>

    </div>
  );
}
