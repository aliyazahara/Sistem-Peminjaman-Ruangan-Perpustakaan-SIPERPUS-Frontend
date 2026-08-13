import { useState } from "react";
import { Menu, X, LogOut, User } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";

/**
 * StudentNavbar
 */
export default function StudentNavbar({
  isLoggedIn,
  currentUser,
  reservations = [],
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // AUTHENTICATION HANDLERS
  const handleSsoLogin = () => {
    window.location.href = "http://trolly-lib.ums.ac.id:8001/cas/callback";
  };

  const handleSsoLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    sessionStorage.clear();

    window.location.href = "http://trolly-lib.ums.ac.id:8001/logout-sso";
  };

  // RENDER UI
  return (
    <>
      {/* NAVBAR HEADER STICKY */}
      <header className="bg-[#333483] text-white sticky top-0 z-50 font-sans border-b-4 border-[#F2B200]">
        <div className="w-full px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo & Judul Aplikasi */}
          <div className="flex items-center">
            <h1 className="text-xl font-black text-white tracking-wider uppercase leading-none">
              SIPERPUS
            </h1>
          </div>

          {/* Navigasi Desktop */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                {/* Dropdown Notifikasi Aktivitas Desktop */}
                <NotificationDropdown reservations={reservations} />

                {/* Profil Pemustaka (Nama & Username/NIM CAS) */}
                <div className="text-right">
                  <p className="text-xs font-bold text-white leading-tight">
                    {currentUser?.name || "Mahasiswa UMS"}
                  </p>
                  <p className="text-[10px] text-gray-300 font-mono mt-0.5">
                    {currentUser?.cas_username || "-"}
                  </p>
                </div>

                {/* Tombol Logout SSO */}
                <button
                  type="button"
                  onClick={handleSsoLogout}
                  className="bg-transparent hover:bg-[#F2B200] text-[#F2B200] hover:text-[#333483] font-bold text-xs uppercase px-3.5 py-1.5 border-2 border-[#F2B200] transition-colors duration-150 cursor-pointer"
                  title="Logout SSO UMS"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSsoLogin}
                className="bg-transparent hover:bg-[#F2B200] text-[#F2B200] hover:text-[#333483] font-bold text-xs uppercase px-5 py-2 border-2 border-[#F2B200] transition-colors duration-150 cursor-pointer"
              >
                Login SSO UMS
              </button>
            )}
          </div>

          {/* Tombol Hamburger Menu (Khusus Mobile) */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 text-[#F2B200] hover:text-white cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu (Slide In) */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#333483] border-t border-[#001F4D] px-5 py-4 space-y-4 font-sans animate-in slide-in-from-top duration-150">
            {isLoggedIn ? (
              <>
                {/* Info Pengguna Mobile */}
                <div className="flex items-center gap-3 pb-3 border-b border-[#001F4D]">
                  <div className="w-10 h-10 bg-[#001F4D] border border-[#F2B200] flex items-center justify-center text-[#F2B200]">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {currentUser?.name || "Mahasiswa UMS"}
                    </p>
                    <p className="text-[10px] text-[#F2B200] font-mono">
                      {currentUser?.cas_username || "-"}
                    </p>
                  </div>
                </div>

                {/* Tombol Logout Mobile */}
                <button
                  type="button"
                  onClick={handleSsoLogout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase py-2.5 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSsoLogin}
                className="w-full bg-[#F2B200] text-[#333483] font-bold text-xs uppercase py-2.5 transition cursor-pointer"
              >
                Login SSO UMS
              </button>
            )}
          </div>
        )}
      </header>

      {/* Floating Notification Button (Khusus Tampilan Mobile saat Login) */}
      {isLoggedIn && (
        <div className="md:hidden">
          <NotificationDropdown
            reservations={reservations}
            isMobileFloating={true}
          />
        </div>
      )}
    </>
  );
}