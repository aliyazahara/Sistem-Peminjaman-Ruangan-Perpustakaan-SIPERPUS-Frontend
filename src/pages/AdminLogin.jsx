import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, AlertCircle, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Kredensial Statis Admin Perpus
    const ADMIN_EMAIL = "adminperpus@ums.ac.id";
    const ADMIN_PASSWORD = "admin123";

    setTimeout(() => {
      if (email.trim() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        localStorage.setItem("isAdminLoggedIn", "true");
        localStorage.setItem("adminUser", JSON.stringify({ email: ADMIN_EMAIL, role: "admin" }));
        navigate("/admin");
      } else {
        setError("Email atau password yang Anda masukkan salah.");
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#E8EAF3] flex items-center justify-center p-4 font-sans text-[#14153F]">
      <div className="bg-[#E8EAF3] border-2 border-[#14153F] w-full max-w-md p-6 sm:p-8 shadow-none rounded-none">
        
        {/* Header Modal Login */}
        <div className="text-center mb-6 pb-4 border-b border-[#14153F]">
          <div className="w-12 h-12 bg-[#14153F] text-[#E8EAF3] mx-auto flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6 text-[#F2B200]" />
          </div>
          <h1 className="text-lg font-black uppercase tracking-wider text-[#14153F]">
            Login Admin SIPERPUS
          </h1>
          <p className="text-xs text-gray-600 mt-1 font-medium">
            Masukan kredensial admin untuk mengelola reservasi
          </p>
        </div>

        {/* Notifikasi Error */}
        {error && (
          <div className="mb-5 p-3 bg-red-100 border border-red-700 text-red-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Input */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#14153F] mb-1.5">
              Email Admin
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="adminperpus@ums.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#14153F] pl-9 pr-3 py-2 text-xs font-medium text-[#14153F] outline-none focus:ring-1 focus:ring-[#14153F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#14153F] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#14153F] pl-9 pr-3 py-2 text-xs font-medium text-[#14153F] outline-none focus:ring-1 focus:ring-[#14153F]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] font-bold text-xs uppercase py-2.5 transition border border-[#14153F] cursor-pointer disabled:opacity-50"
          >
            {loading ? "Memverifikasi..." : "Masuk Sesi Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}