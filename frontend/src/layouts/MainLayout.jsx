
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AdminSidebar from "../components/AdminSidebar";
import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  const { user, isAuthenticated } = useAuth();

  const isAdmin =
    isAuthenticated && user?.role === "ADMIN";

  // Tampilan khusus admin
  if (isAdmin) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    );
  }

  // Tampilan customer dan pengunjung
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
