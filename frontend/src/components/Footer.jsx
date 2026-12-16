
import { Cpu } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-20 bg-gray-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2 text-2xl font-bold text-white">
            <Cpu />
            TechMart
          </div>
          <p className="text-sm leading-6 text-gray-400">
            Marketplace komponen PC dan elektronik untuk kebutuhan teknologi.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Navigasi</h3>
          <div className="flex flex-col gap-3 text-sm">
            <Link to="/">Home</Link>
            <Link to="/products">Produk</Link>
            <Link to="/pc-builder">PC Builder</Link>
            <Link to="/orders">Pesanan Saya</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">TechMart</h3>
          <p className="text-sm leading-6 text-gray-400">
            Your Technology Shopping Partner.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-800 py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} TechMart. All rights reserved.
      </div>
    </footer>
  );
}
