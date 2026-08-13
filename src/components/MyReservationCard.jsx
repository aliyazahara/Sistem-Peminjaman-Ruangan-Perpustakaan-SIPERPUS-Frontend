import { XCircle, PlusCircle } from "lucide-react";

// HELPER FUNCTIONS & CONSTANTS

/** Format string tanggal dari API ke format Indonesia (Singkat) */
function formatDate(dateTimeStr) {
  if (!dateTimeStr) return "-";
  const d = new Date(dateTimeStr.replace(" ", "T"));
  return d.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
}

/** Format string jam dari API ke format waktu lokal (00:00) */
function formatTime(dateTimeStr) {
  if (!dateTimeStr) return "-";
  const d = new Date(dateTimeStr.replace(" ", "T"));
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

/** Pemetaan warna badge status berdasarkan palet warna UMS */
const STATUS_BADGE = {
  pending: "bg-[#F2B200] text-[#333483] font-bold border border-[#F2B200]",
  disetujui: "bg-emerald-600 text-white font-bold border border-emerald-600",
  digunakan: "bg-blue-500 text-white font-bold border border-blue-500",
};

// MAIN COMPONENT

/**
 * MyReservationCard
 * 
 * Komponen kartu di dashboard pemustaka.
 * Menampilkan rincian reservasi aktif yang sedang berjalan, status persetujuan, 
 * tombol pembatalan, atau tombol ajukan reservasi baru jika tidak ada reservasi aktif.
 */
export default function MyReservationCard({
  activeReservation,
  onCancel,
  onCreateNew,
  loading,
  isLoggedIn,
}) {
  return (
    <div className="space-y-3 font-sans text-white">
      
      {/* 1. KONDISI: ADA RESERVASI AKTIF */}
      {activeReservation ? (
        <div className="bg-transparent border-2 border-white/80 p-4">
          
          {/* Header Kartu: Nama Ruangan & Status Badge */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">
                Ruangan
              </p>
              <p className="text-xs font-bold text-white leading-tight mt-0.5">
                {activeReservation.room?.name || "Ruangan Perpustakaan"}
              </p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 uppercase shrink-0 tracking-wider ${
                STATUS_BADGE[activeReservation.status] ||
                "bg-[#333483] text-white border border-white"
              }`}
            >
              {activeReservation.status}
            </span>
          </div>

          {/* Rincian Tanggal & Jam */}
          <div className="grid grid-cols-2 gap-2 text-xs border-t border-white/20 pt-3">
            <div>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">
                Waktu
              </p>
              <p className="font-mono text-xs font-bold text-white mt-0.5">
                {formatTime(activeReservation.start_time)} –{" "}
                {formatTime(activeReservation.end_time)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">
                Tanggal
              </p>
              <p className="font-mono text-xs font-bold text-white mt-0.5">
                {formatDate(activeReservation.start_time)}
              </p>
            </div>
          </div>

          {/* Tombol Pembatalan atau Pesan Bantuan Admin */}
          {activeReservation.status === "pending" ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="mt-4 w-full flex items-center justify-center gap-1.5 bg-transparent hover:bg-red-600 text-red-500 hover:text-white font-bold text-xs py-2.5 transition-colors uppercase tracking-wider border-2 border-red-600 disabled:opacity-50 cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>{loading ? "Memproses..." : "Batalkan Reservasi"}</span>
            </button>
          ) : (
            <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-gray-300 text-center bg-transparent py-2 border border-white/30">
              Hubungi Admin untuk membatalkan
            </p>
          )}

        </div>
      ) : null}

      {/* 2. KONDISI: TIDAK ADA RESERVASI AKTIF */}
      {!activeReservation && (
        isLoggedIn ? (
          /* Tombol Buat Reservasi Baru */
          <button
            type="button"
            onClick={onCreateNew}
            className="w-full flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-wider py-2.5 bg-transparent hover:bg-[#F2B200] text-[#F2B200] hover:text-[#333483] border-2 border-[#F2B200] cursor-pointer transition-colors duration-150 group"
          >
            <PlusCircle className="w-4 h-4 text-[#F2B200] group-hover:text-[#333483] transition-colors" />
            <span>Buat Reservasi Baru</span>
          </button>
        ) : (
          /* Teks Informasi Ketika Belum Login */
          <div className="w-full py-2.5 px-4 bg-transparent border-2 border-white/80 text-center">
            <span className="text-gray-200 text-xs font-bold uppercase tracking-wider">
              Login untuk Membuat Reservasi
            </span>
          </div>
        )
      )}

      {/* Catatan Tambahan Jika Punya Reservasi Aktif */}
      {activeReservation && (
        <p className="text-[10px] text-gray-300 italic text-center mt-2">
          Selesaikan atau batalkan reservasi aktif Anda terlebih dahulu.
        </p>
      )}

    </div>
  );
}