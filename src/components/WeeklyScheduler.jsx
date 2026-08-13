import { useMemo } from "react";

// ==========================================
// CONSTANTS & CONFIGURATION
// ==========================================

const START_HOUR = 7;
const END_HOUR = 20;
const ROW_HEIGHT = 42;
const ALLOWED_STATUSES = ["pending", "disetujui", "digunakan"];

/** Generate daftar slot jam 30 menit dari jam 07:00 hingga 19:30 */
function generateTimeSlots() {
  const slots = [];
  for (let h = START_HOUR; h < END_HOUR; h++) {
    const hourStr = String(h).padStart(2, "0");
    slots.push(`${hourStr}:00`);
    if (h < 19) {
      slots.push(`${hourStr}:30`);
    }
  }
  return slots;
}

const TIME_SLOTS = generateTimeSlots();

/** Format tanggal singkat Bahasa Indonesia (contoh: "14 Agu") */
function formatShortDate(d) {
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

/** Format nama hari Bahasa Indonesia (contoh: "SEN") */
function getDayName(d) {
  return d.toLocaleDateString("id-ID", { weekday: "short" }).toUpperCase();
}

/** Menghitung 7 hari operasional perpustakaan (melompati hari Minggu) */
function getOperationalDays() {
  const days = [];
  const today = new Date();
  let current = new Date(today);

  while (days.length < 7) {
    if (current.getDay() !== 0) {
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, "0");
      const day = String(current.getDate()).padStart(2, "0");

      days.push({
        name: getDayName(current),
        dateStr: `${year}-${month}-${day}`,
        displayDate: formatShortDate(current),
        isToday: current.toDateString() === today.toDateString(),
      });
    }
    current.setDate(current.getDate() + 1);
  }

  return days;
}

// MAIN COMPONENT

/**
 * WeeklyScheduler
 * 
 * Komponen jadwal mingguan interaktif (7 hari kerja) untuk visualisasi ketersediaan ruangan.
 * Menampilkan slot waktu terisi (merah) dan slot waktu yang dapat diklik untuk reservasi baru.
 */
export default function WeeklyScheduler({
  reservations = [],
  selectedRoomId,
  onSelectSlot,
  hasActiveBooking,
}) {
  // Memoize perhitungan hari operasional agar tidak dihitung ulang setiap render
  const displayDays = useMemo(() => getOperationalDays(), []);

  // Filter reservasi khusus ruangan yang dipilih dan berstatus aktif
  const roomReservations = useMemo(() => {
    return reservations.filter(
      (r) =>
        String(r.room_id) === String(selectedRoomId) &&
        ALLOWED_STATUSES.includes(r.status)
    );
  }, [reservations, selectedRoomId]);

  return (
    <div className="w-full relative overflow-hidden text-[#1A1A1A] font-sans border border-[#333483]">
      {/* Container Scroll Area */}
      <div 
        className="overflow-x-auto max-h-[460px] overflow-y-auto relative"
        style={{ scrollbarColor: "#333483 transparent" }}
      >
        
        {/* Sticky Header Grid Tanggal (Biru UMS) */}
        <div className="min-w-[700px] grid grid-cols-[70px_repeat(7,1fr)] bg-[#333483] text-white text-xs font-bold sticky top-0 z-30 border-b border-[#333483]">
          <div className="px-2 py-2.5 font-bold text-white uppercase text-[10px] tracking-wider border-r border-white/20 flex items-center justify-center">
            Waktu
          </div>
          {displayDays.map((d) => (
            <div
              key={d.dateStr}
              className={`px-2 py-2 text-center transition border-r border-white/20 last:border-r-0 ${
                d.isToday 
                  ? "bg-[#F2B200] text-[#333483] font-black" 
                  : "bg-[#333483] text-white"
              }`}
            >
              <div className="text-[11px] font-bold">{d.displayDate}</div>
              <div className="text-[10px] font-mono uppercase mt-0.5 opacity-90">
                {d.name}
              </div>
            </div>
          ))}
        </div>

        {/* Body Grid Jadwal */}
        <div className="min-w-[700px] grid grid-cols-[70px_repeat(7,1fr)] relative bg-white">
          
          {/* Kolom Waktu (Kiri) */}
          <div className="border-r border-gray-300 bg-gray-50">
            {TIME_SLOTS.map((slot) => (
              <div
                key={slot}
                style={{ height: ROW_HEIGHT }}
                className={`px-1 flex items-center justify-center border-b border-gray-200 font-mono ${
                  slot.endsWith(":30")
                    ? "text-gray-400 text-[10px]"
                    : "text-[#333483] font-bold text-[11px]"
                }`}
              >
                {slot}
              </div>
            ))}
          </div>

          {/* Kolom 7 Hari Kerja */}
          {displayDays.map((dayObj) => (
            <div
              key={dayObj.dateStr}
              className="relative border-r border-gray-200 last:border-r-0"
            >
              {/* Grid Baris Slot Jam */}
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot}
                  style={{ height: ROW_HEIGHT }}
                  onClick={() =>
                    onSelectSlot?.({ date: dayObj.dateStr, startTime: slot })
                  }
                  className={`border-b relative flex items-center justify-center transition-colors duration-150 ${
                    slot.endsWith(":30")
                      ? "border-dashed border-gray-200"
                      : "border-gray-200"
                  } ${
                    hasActiveBooking
                      ? "cursor-not-allowed"
                      : "hover:bg-[#F2B200]/20 hover:cursor-pointer group"
                  }`}
                >
                  {!hasActiveBooking && (
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-[#333483] bg-[#F2B200] px-2 py-0.5 border border-[#333483] pointer-events-none z-20 uppercase tracking-wider shadow-xs">
                      + {slot}
                    </span>
                  )}
                </div>
              ))}

              {/* Overlapping Render Box untuk Slot Terisi (Merah Soft) */}
              {roomReservations
                .filter((r) => r.start_time?.slice(0, 10) === dayObj.dateStr)
                .map((r) => {
                  const dStart = new Date(r.start_time.replace(" ", "T"));
                  const dEnd = new Date(r.end_time.replace(" ", "T"));

                  const startMin = dStart.getHours() * 60 + dStart.getMinutes();
                  const endMin = dEnd.getHours() * 60 + dEnd.getMinutes();

                  // Kalkulasi posisi pixel top & height berdasarkan durasi menit
                  const top = ((startMin - START_HOUR * 60) / 30) * ROW_HEIGHT;
                  const height = ((endMin - startMin) / 30) * ROW_HEIGHT;

                  return (
                    <div
                      key={r.id}
                      style={{
                        top: `${top + 1}px`,
                        height: `${Math.max(height - 2, 28)}px`,
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute inset-x-0.5 bg-red-100/90 text-red-700 text-[10px] z-10 flex items-center justify-center font-bold transition cursor-pointer uppercase shadow-xs border border-red-300"
                      title={`${r.room?.name || ""} (${r.user?.name || ""})`}
                    >
                      Terisi
                    </div>
                  );
                })}
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}