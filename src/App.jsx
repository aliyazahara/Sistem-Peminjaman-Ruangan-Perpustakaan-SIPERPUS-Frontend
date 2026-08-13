import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PemustakaDashboard from "./pages/PemustakaDashboard";
import AdminReservasi from "./pages/AdminReservasi";
import AdminRuangan from "./pages/AdminRuangan";
import AdminLogin from "./pages/AdminLogin";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Route Mahasiswa / Pemustaka Public */}
        <Route path="/" element={<PemustakaDashboard />} />

        {/* Route Login Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminReservasi />} />
          <Route path="/admin/reservasi" element={<AdminReservasi />} />
          <Route path="/admin/ruangan" element={<AdminRuangan />} />
        </Route>

        {/* Fallback Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}