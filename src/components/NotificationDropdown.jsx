import { useState, useRef, useEffect, useMemo } from "react";
import { Bell, CheckCircle2, XCircle, Info, X } from "lucide-react";

// HELPER FUNCTIONS

/** Menghitung selisih waktu relatif (misal: "5m yang lalu", "2j yang lalu") */
function timeAgo(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";

  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return "Baru saja";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m yang lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}j yang lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari yang lalu`;

  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

// SUB-COMPONENT: NOTIFICATION ITEM

/** Sub-komponen internal untuk merender baris item notifikasi */
function NotificationItem({ reservation, isUnread }) {
  const isRejected = reservation.status === "ditolak";
  const isApproved = reservation.status === "disetujui";
  const reason = reservation.catatan || reservation.note;
  const timeText = timeAgo(reservation.updated_at || reservation.created_at);

  return (
    <div className="p-3.5 bg-white hover:bg-[#F4F6F9] text-[#1A1A1A] transition-colors duration-150 cursor-pointer">
      <div className="flex items-start gap-2.5">
        
        {/* Status Icon */}
        <div className="mt-0.5 shrink-0">
          {isRejected && <XCircle className="w-4.5 h-4.5 text-red-600 shrink-0" />}
          {isApproved && <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />}
          {!isRejected && !isApproved && <Info className="w-4.5 h-4.5 text-[#333483] shrink-0" />}
        </div>

        {/* Message Content */}
        <div className="flex-1 text-xs leading-relaxed">
          {isRejected ? (
            <p>
              Pengajuan untuk{" "}
              <span className="font-bold text-[#333483]">
                {reservation.room?.name || "Ruangan"}
              </span>{" "}
              <span className="font-black text-red-600 underline">DITOLAK</span>
              {reason ? (
                <>
                  {" "}dengan alasan: <span className="italic font-medium">"{reason}"</span>
                </>
              ) : (
                "."
              )}
            </p>
          ) : isApproved ? (
            <p>
              Pengajuan untuk{" "}
              <span className="font-bold text-[#333483]">
                {reservation.room?.name || "Ruangan"}
              </span>{" "}
              <span className="font-black text-emerald-700">DISETUJUI</span>.
            </p>
          ) : (
            <p>
              Reservasi untuk{" "}
              <span className="font-bold text-[#333483]">
                {reservation.room?.name || "Ruangan"}
              </span>{" "}
              berstatus <span className="font-bold">{reservation.status}</span>.
            </p>
          )}

          {/* Time & Unread Badge */}
          {timeText && (
            <span className="text-[10px] text-gray-500 font-mono font-semibold block mt-1">
              {timeText} {isUnread && "• Baru"}
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

// MAIN COMPONENT

/**
 * NotificationDropdown
 * 
 * Mendukung dua mode tampilan:
 * 1. Mobile Floating Button (TOMBOL ORANYE MENGAMBANG)
 * 2. Desktop Navbar Icon Dropdown
 */
export default function NotificationDropdown({
  reservations = [],
  isMobileFloating = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Read notification IDs State
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem("read_notification_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter 5 notifikasi aktivitas terbaru
  const notifications = useMemo(() => {
    return reservations
      .filter((r) => ["disetujui", "ditolak", "digunakan", "selesai"].includes(r.status))
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);
  }, [reservations]);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !readIds.includes(n.id)).length;
  }, [notifications, readIds]);

  // Toggle dropdown & tandai notifikasi sudah dibaca
  const handleToggle = () => {
    setIsOpen((prev) => {
      const nextState = !prev;
      if (nextState && unreadCount > 0) {
        const currentIds = notifications.map((n) => n.id);
        const updatedReadIds = Array.from(new Set([...readIds, ...currentIds]));
        setReadIds(updatedReadIds);
        localStorage.setItem("read_notification_ids", JSON.stringify(updatedReadIds));
      }
      return nextState;
    });
  };

  // Close dropdown saat mengklik di luar area
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // RENDER LIST CONTENT (COMMON)
  const renderNotificationList = () => (
    <div
      className="max-h-80 overflow-y-auto divide-y divide-gray-200"
      style={{ scrollbarColor: "#333483 transparent" }}
    >
      {notifications.length === 0 ? (
        <div className="p-6 text-center text-gray-500 text-xs font-medium">
          Belum ada notifikasi baru.
        </div>
      ) : (
        notifications.map((r) => (
          <NotificationItem
            key={r.id}
            reservation={r}
            isUnread={!readIds.includes(r.id)}
          />
        ))
      )}
    </div>
  );

  // MODE 1: MOBILE FLOATING BUTTON
  if (isMobileFloating) {
    return (
      <div ref={dropdownRef}>
        {/* Tombol Lonceng Mengambang Oranye */}
        <div className="fixed bottom-5 right-5 z-50">
          <button
            type="button"
            onClick={handleToggle}
            className="w-11 h-11 bg-[#F2B200] rounded-full shadow-lg shadow-black/50 flex items-center justify-center relative active:scale-90 transition-transform cursor-pointer"
            title="Notifikasi"
          >
            <Bell className="w-5 h-5 text-white fill-white" />

            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] flex items-center justify-center px-1 text-[9px] font-bold font-mono text-white bg-red-600 rounded-full border border-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Popover Card pada Tampilan Mobile */}
        {isOpen && (
          <div className="fixed left-4 right-4 bottom-20 bg-white text-[#1A1A1A] border-2 border-[#333483] shadow-2xl z-50 overflow-hidden rounded-none animate-in fade-in duration-150">
            <div className="flex items-center justify-between px-4 py-3 bg-[#333483] text-white border-b border-[#001F4D]">
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-white">
                <Bell className="w-4 h-4 text-[#F2B200]" /> Notifikasi
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#F2B200] font-mono font-bold uppercase">
                  {notifications.length} Aktivitas
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:text-[#F2B200] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {renderNotificationList()}
          </div>
        )}
      </div>
    );
  }

  // MODE 2: DESKTOP NAVBAR DROPDOWN
  return (
    <div className="relative font-sans text-[#1A1A1A]" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="relative p-2 text-white hover:bg-[#001F4D] transition-colors cursor-pointer group"
        title="Notifikasi"
      >
        <Bell className="w-5 h-5 text-white" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-bold font-mono text-white bg-red-600 rounded-full border border-white shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-[#1A1A1A] border border-[#333483] shadow-lg z-50 overflow-hidden animate-in fade-in duration-150">
          <div className="flex items-center justify-between px-4 py-3 bg-[#333483] text-white border-b border-[#001F4D]">
            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-white">
              <Bell className="w-4 h-4 text-[#F2B200]" /> Notifikasi
            </h3>
            <span className="text-[10px] text-[#F2B200] font-mono font-bold uppercase">
              {notifications.length} Aktivitas
            </span>
          </div>

          {renderNotificationList()}
        </div>
      )}
    </div>
  );
}