import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { ClipboardList, DoorOpen, LogOut } from "lucide-react";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // HANDLERS
  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    localStorage.removeItem("adminUser");
    navigate("/admin/login");
  };

  // Pengecekan aktif khusus untuk halaman Kelola Reservasi (/admin atau /admin/reservasi)
  const isReservasiActive =
    location.pathname === "/admin" || location.pathname === "/admin/reservasi";

  // Class dasar styling untuk item navigasi
  const baseNavLinkClass =
    "flex items-center gap-3 px-4 py-3 rounded-none text-xs font-bold uppercase tracking-wider transition-colors";

  // RENDER UI
  return (
    <aside className="w-64 h-screen fixed top-0 left-0 bg-[#E8EAF3] border-r border-[#14153F] flex flex-col flex-shrink-0 z-30 font-sans text-[#14153F]">
      
      {/* Header Branding Sidebar */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-[#14153F]">
        <div>
          <p className="text-base font-black text-[#14153F] leading-tight uppercase tracking-wider">
            SIPERPUS ADMIN
          </p>
          <p className="text-[10px] text-gray-500 font-mono mt-0.5">
            Resource Management
          </p>
        </div>
      </div>

      {/* Navigasi Utama */}
      <nav className="flex-1 px-3 py-4 space-y-2">
        {/* Menu 1: Kelola Reservasi */}
        <NavLink
          to="/admin/reservasi"
          className={`${baseNavLinkClass} ${
            isReservasiActive
              ? "bg-[#14153F] text-[#E8EAF3]"
              : "text-[#14153F] hover:bg-[#14153F]/10"
          }`}
        >
          <ClipboardList className="w-4 h-4 shrink-0" />
          <span>Kelola Reservasi</span>
        </NavLink>

        {/* Menu 2: Katalog Ruangan */}
        <NavLink
          to="/admin/ruangan"
          className={({ isActive }) =>
            `${baseNavLinkClass} ${
              isActive
                ? "bg-[#14153F] text-[#E8EAF3]"
                : "text-[#14153F] hover:bg-[#14153F]/10"
            }`
          }
        >
          <DoorOpen className="w-4 h-4 shrink-0" />
          <span>Katalog Ruangan</span>
        </NavLink>
      </nav>

      {/* Footer / Tombol Logout */}
      <div className="px-3 pb-6 pt-3 border-t border-[#14153F]">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-none text-xs font-bold uppercase tracking-wider text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] border border-[#14153F] w-full transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
}