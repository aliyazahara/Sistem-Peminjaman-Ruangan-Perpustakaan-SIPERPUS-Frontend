import { useEffect, useState, useCallback, useMemo } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import StudentNavbar from "../components/StudentNavbar";
import WeeklyScheduler from "../components/WeeklyScheduler";
import MyReservationCard from "../components/MyReservationCard";
import RoomGalleryCard from "../components/RoomGalleryCard";
import BookingModal from "../components/BookingModal";
import GuideModal from "../components/GuideModal";
import StudentCancelConfirmModal from "../components/StudentCancelConfirmModal";
import { getRooms, getReservations, cancelReservation } from "../services/api";

// CONSTANTS & HELPER FUNCTIONS

const ACTIVE_STATUSES = ["pending", "disetujui", "digunakan"];

/** Menghitung rentang 7 hari operasional (melompati hari Minggu) */
function getOperationalRangeLabel() {
  const today = new Date();
  let endDay = new Date(today);
  let daysCount = 0;

  while (daysCount < 7) {
    if (endDay.getDay() !== 0) {
      daysCount++;
    }
    if (daysCount < 7) {
      endDay.setDate(endDay.getDate() + 1);
    }
  }

  const formatDateShort = (d) =>
    d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });

  return `${formatDateShort(today)} – ${formatDateShort(endDay)} ${today.getFullYear()}`;
}

// MAIN COMPONENT

/**
 * PemustakaDashboard
 * 
 * Halaman utama (Dashboard) untuk pemustaka (Mahasiswa/Dosen).
 */
export default function PemustakaDashboard() {
  // STATES
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [initialBookingData, setInitialBookingData] = useState(null);
  const [shakeOffset, setShakeOffset] = useState(0);

  // Authentication States
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("isLoggedIn") === "true";
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const rangeLabel = useMemo(() => getOperationalRangeLabel(), []);

  // TOAST & ANIMATION HELPERS
  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const triggerShake = () => {
    const sequence = [-20, 20, -18, 18, -12, 12, -6, 6, 0];
    sequence.forEach((offset, index) => {
      setTimeout(() => {
        setShakeOffset(offset);
      }, index * 40);
    });
  };

  // MEMOIZED DATA COMPUTATIONS
  const hasActiveBooking = useMemo(() => {
    return (
      isLoggedIn &&
      reservations.some(
        (r) =>
          String(r.user_id) === String(currentUser?.id) &&
          ACTIVE_STATUSES.includes(r.status)
      )
    );
  }, [isLoggedIn, reservations, currentUser?.id]);

  const selectedRoom = useMemo(() => {
    return rooms.find((r) => String(r.id) === String(selectedRoomId));
  }, [rooms, selectedRoomId]);

  const activeReservation = useMemo(() => {
    if (!isLoggedIn || !currentUser?.id) return null;
    const sorted = [...reservations].sort((a, b) => b.id - a.id);
    const latest = sorted.find((r) => String(r.user_id) === String(currentUser.id));
    return latest && ACTIVE_STATUSES.includes(latest.status) ? latest : null;
  }, [isLoggedIn, reservations, currentUser?.id]);

  // API DATA FETCHING
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [roomsRes, reservationsRes] = await Promise.all([
        getRooms(),
        getReservations(),
      ]);
      const roomList = roomsRes.data?.data || roomsRes.data || [];
      setRooms(roomList);
      setReservations(reservationsRes.data?.data || reservationsRes.data || []);
      if (roomList.length > 0 && !selectedRoomId) {
        setSelectedRoomId(roomList[0].id);
      }
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, [selectedRoomId, showToast]);

  // Handle SSO Callback Params & Initial Load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const loginSuccess = params.get("login_success");
    const userIdFromUrl = params.get("user_id");
    const nameFromUrl = params.get("name");
    const casUsernameFromUrl = params.get("cas_username");
    const loggedOut = params.get("logged_out");

    if (loginSuccess === "true" && userIdFromUrl) {
      const loggedUser = {
        id: Number(userIdFromUrl),
        name: nameFromUrl || "Mahasiswa UMS",
        cas_username: casUsernameFromUrl || "-",
      };

      setCurrentUser(loggedUser);
      localStorage.setItem("user", JSON.stringify(loggedUser));
      setIsLoggedIn(true);
      localStorage.setItem("isLoggedIn", "true");
      showToast("success", "Berhasil login dengan akun SSO UMS!");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (loggedOut === "true") {
      localStorage.clear();
      sessionStorage.clear();

      setIsLoggedIn(false);
      setCurrentUser(null);

      showToast("success", "Berhasil logout dari sistem.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    loadData();
  }, [loadData, showToast]);

  // EVENT HANDLERS
  const handleSelectSlot = ({ date, startTime }) => {
    if (!isLoggedIn || hasActiveBooking) {
      triggerShake();
      return;
    }

    const startHour = parseInt(startTime.split(":")[0], 10);
    const endHour = startHour + 1;
    const endTime = `${String(endHour).padStart(2, "0")}:00`;

    setInitialBookingData({ date, startTime, endTime });
    setShowBookingModal(true);
  };

  const handleDismissRejected = () => {
    if (activeReservation) {
      setReservations((prev) => prev.filter((r) => r.id !== activeReservation.id));
    }
  };

  const handleCancelClick = () => {
    if (!activeReservation) return;
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!activeReservation) return;
    setActionLoading(true);
    try {
      await cancelReservation(activeReservation.id);
      showToast("success", "Reservasi berhasil dibatalkan.");
      setShowCancelModal(false);
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal membatalkan reservasi.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    showToast("success", "Reservasi berhasil diajukan. Menunggu persetujuan admin.");
    loadData();
  };

  // RENDER UI
  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#1A1A1A] font-sans flex flex-col justify-between">
      {/* Navbar Pemustaka */}
      <StudentNavbar 
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        reservations={reservations}
      />

      {/* Main Split Layout */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 w-full">
        
        {/* Area Kiri: Jadwal & Pemilihan Ruangan */}
        <div className="lg:col-span-9 xl:col-span-9 p-4 sm:p-8 space-y-6 bg-[#F4F6F9] border-r border-gray-300">
          
          {/* Header Dropdown Pilih Ruangan */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 bg-white p-4 border border-gray-300 shadow-xs">
            <h1 className="text-xs font-bold text-[#000] uppercase tracking-wider whitespace-nowrap">
              Pilih Ruangan:
            </h1>
            <div className="w-full sm:max-w-xs flex-1">
              <select
                value={selectedRoomId || ""}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full bg-white border border-[#000] text-[#000] px-3.5 py-2 text-xs font-bold uppercase cursor-pointer outline-none focus:ring-1 focus:ring-[#000]"
              >
                {rooms.map((room) => (
                  <option key={room.id} value={room.id} className="bg-white text-[#333483]">
                    {room.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Detail Ruangan (Khusus Tampilan Mobile) */}
          <div className="lg:hidden bg-[#333483] text-white p-5 border border-[#001F4D]">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-[#001F4D]">
              Detail & Fasilitas Ruangan
            </h2>
            <RoomGalleryCard room={selectedRoom} />
          </div>

          {/* Tabel Jadwal Peminjaman */}
          <div className="bg-white p-4 sm:p-6 border border-gray-300 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-black text-[#000] uppercase tracking-wider">
                  Jadwal Peminjaman
                </h2>
                
                {/* Badge Tanggal Operasional */}
                <span className="text-[11px] font-mono font-bold text-[#000] bg-transparent px-2 py-0.5 border border-[#333483]">
                  {rangeLabel}
                </span>

                {/* Tombol Modal Panduan */}
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="text-[10px] font-bold uppercase tracking-wider text-[#000] bg-transparent hover:bg-[#F2B200] px-2 py-0.5 border border-[#333483] transition-colors cursor-pointer"
                >
                  Panduan
                </button>
              </div>

              {/* Indikator Status Warna Slot */}
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase text-[#000]">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-red-600/85 border border-red-600" /> Terisi
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-white border border-[#000]" /> Tersedia
                </span>
              </div>
            </div>

            {/* Grid Scheduler Komponen */}
            <div className="overflow-x-auto">
              <WeeklyScheduler
                reservations={reservations.length ? reservations : []}
                selectedRoomId={selectedRoomId}
                onSelectSlot={handleSelectSlot}
                hasActiveBooking={hasActiveBooking}
              />
            </div>
          </div>
        </div>

        {/* Area Kanan: Sidebar Panel Biru UMS */}
        <div className="lg:col-span-3 xl:col-span-3 bg-[#333483] text-white p-6 space-y-6 min-h-full">
          
          {/* Section 1: Kartu Reservasi Saya */}
          <div 
            style={{ transform: `translateX(${shakeOffset}px)` }}
            className="transition-transform duration-75"
          >
            <h2 className="text-xs font-bold text-[#FFF] uppercase tracking-wider mb-3 pb-2 border-b border-[#001F4D]">
              Reservasi Saya
            </h2>
            
            <MyReservationCard
              activeReservation={activeReservation}
              onCancel={handleCancelClick}
              onDismissRejected={handleDismissRejected}
              onCreateNew={() => setShowBookingModal(true)}
              loading={actionLoading}
              isLoggedIn={isLoggedIn}
            />
          </div>

          {/* Section 2: Detail Ruangan (Desktop Panel) */}
          <div className="hidden lg:block pt-4 border-t border-[#001F4D]">
            <h2 className="text-xs font-bold text-[#FFF] uppercase tracking-wider mb-4">
              Detail Ruangan
            </h2>
            <RoomGalleryCard room={selectedRoom} />
          </div>
        </div>
      </main>

      {/* Modals & Overlays */}
      <GuideModal 
        isOpen={isGuideOpen} 
        onClose={() => setIsGuideOpen(false)} 
      />

      {showBookingModal && selectedRoom && (
        <BookingModal
          room={selectedRoom}
          currentUser={currentUser}
          initialData={initialBookingData}
          existingReservations={reservations.filter(
            (r) => String(r.room_id) === String(selectedRoom.id)
          )}
          onClose={() => {
            setShowBookingModal(false);
            setInitialBookingData(null);
          }}
          onSuccess={handleBookingSuccess}
          onError={(msg) => showToast("error", msg)}
        />
      )}

      {showCancelModal && (
        <StudentCancelConfirmModal
          reservation={activeReservation}
          submitting={actionLoading}
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleConfirmCancel}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 border border-[#333483] shadow-md text-xs font-bold text-white ${
            toast.type === "success" ? "bg-emerald-700" : "bg-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-white" />
          ) : (
            <XCircle className="w-4 h-4 text-white" />
          )}
          {toast.message}
        </div>
      )}

      {/* Fullscreen Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-white/80 flex items-center justify-center z-40 border border-[#333483]">
          <p className="text-[#333483] text-xs font-bold uppercase tracking-wider">
            Memuat data...
          </p>
        </div>
      )}
    </div>
  );
}