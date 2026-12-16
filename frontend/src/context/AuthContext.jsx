
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Periksa token saat aplikasi pertama kali dibuka
  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        const data = response.data;

        setUser(data.user || data.data || data);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const data = response.data;
    const token = data.token || data.data?.token;

    let userData = data.user || data.data?.user;

    if (!token) {
      throw new Error("Token tidak ditemukan dari server.");
    }

    localStorage.setItem("token", token);

    // Jika server tidak mengembalikan data user, ambil dari /me
    if (!userData) {
      const meResponse = await api.get("/auth/me");
      const meData = meResponse.data;

      userData = meData.user || meData.data || meData;
    }

    setUser(userData);

    // Kembalikan objek user agar Login.jsx bisa membaca role
    return userData;
  };

  // Register
  const register = async (name, email, password) => {
    await api.post("/auth/register", {
      name,
      email,
      password,
    });

    return login(email, password);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
