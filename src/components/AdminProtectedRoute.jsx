import { Navigate, Outlet } from "react-router-dom";

/**
 * AdminProtectedRoute
 * 
 * Komponen pembungkus (Route Wrapper) untuk mengamankan halaman-halaman khusus Admin.
 * Memeriksa status login Admin yang tersimpan di LocalStorage.
 * 
 * - Jika Admin BELUM login: Otomatis di-redirect ke halaman login admin (/admin/login).
 * - Jika Admin SUDAH login: Menampilkan komponen anak (child route) melalui <Outlet />.
 */
export default function AdminProtectedRoute() {
  // Cek status otentikasi admin dari LocalStorage
  const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn") === "true";

  // Proteksi akses: kembalikan ke halaman login jika sesi tidak valid/belum login
  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  // Izinkan akses ke rute turunan di dalam kelompok admin
  return <Outlet />;
}