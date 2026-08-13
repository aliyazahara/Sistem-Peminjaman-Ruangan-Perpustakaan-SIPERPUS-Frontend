import { X, BookOpen, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * GuideModal
 * 
 * Komponen modal untuk menampilkan panduan peminjaman ruangan perpustakaan.
 */
export default function GuideModal({ isOpen, onClose }) {
  return (
    <>
      {/* 1. Background Overlay Gelap */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/60 z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* 2. Panel Drawer Meluncur dari Atas */}
      <div
        className={`fixed top-0 left-0 right-0 max-w-xl mx-auto bg-white border-b border-x border-[#333483] rounded-none z-50 transform transition-all duration-300 ease-in-out flex flex-col max-h-[90vh] overflow-hidden font-sans text-[#1A1A1A] shadow-lg ${
          isOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 shadow-none pointer-events-none invisible"
        }`}
      >
        {/* Header Drawer (Biru UMS) */}
        <div className="bg-[#333483] text-white px-5 py-3.5 flex items-center justify-between shrink-0 border-b border-[#001F4D]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#F2B200] shrink-0" />
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                Panduan Peminjaman Ruangan
              </h3>
              <p className="text-[10px] text-[#F2B200] font-medium mt-0.5">
                SIPERPUS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:text-[#F2B200] cursor-pointer p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content - Daftar Ketentuan */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto bg-[#F4F6F9]">
          
          {/* Ketentuan 1: Batas Reservasi Aktif */}
          <div className="flex items-start gap-3 bg-white p-3.5 border border-gray-300 shadow-xs">
            <AlertCircle className="w-4 h-4 text-[#333483] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#333483] uppercase tracking-wider text-[11px] mb-1">
                Ketentuan Batas Reservasi
              </h4>
              <p className="text-[#1A1A1A] leading-relaxed text-xs">
                Setiap pemustaka/mahasiswa hanya diperbolehkan memiliki{" "}
                <strong className="font-bold text-[#333483] underline">
                  1 (satu) reservasi aktif
                </strong>{" "}
                secara bersamaan. Pengajuan reservasi baru dapat dilakukan setelah reservasi sebelumnya berstatus{" "}
                <span className="font-bold text-emerald-700">Selesai</span> atau{" "}
                <span className="font-bold text-red-600">Dibatalkan</span>.
              </p>
            </div>
          </div>

          {/* Ketentuan 2: Cara Pengajuan */}
          <div className="flex items-start gap-3 bg-white p-3.5 border border-gray-300 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-[#333483] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#333483] uppercase tracking-wider text-[11px] mb-1">
                Tata Cara Pengajuan Reservasi
              </h4>
              <p className="text-[#1A1A1A] leading-relaxed text-xs">
                Silakan pilih jadwal yang masih tersedia (
                <span className="inline-block w-2.5 h-2.5 bg-white border border-[#333483] mx-0.5" />{" "}
                <strong>Tersedia</strong>) pada tabel Jadwal Peminjaman. Klik slot waktu yang diinginkan, lalu lengkapi rincian identitas dan kebutuhan peminjaman.
              </p>
            </div>
          </div>

          {/* Ketentuan 3: Batas Waktu Operasional */}
          <div className="flex items-start gap-3 bg-white p-3.5 border border-gray-300 shadow-xs">
            <Clock className="w-4 h-4 text-[#333483] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#333483] uppercase tracking-wider text-[11px] mb-1">
                Batas Waktu Pemesanan
              </h4>
              <p className="text-[#1A1A1A] leading-relaxed text-xs">
                Pemesanan ruangan dapat dilakukan hingga{" "}
                <strong className="font-bold text-[#333483]">
                  7 (tujuh) hari ke depan
                </strong>{" "}
                dari hari ini (operasional perpustakaan berlaku Senin – Sabtu).
              </p>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 bg-white border-t border-gray-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#F2B200] hover:bg-yellow-400 text-[#333483] border border-[#F2B200] font-bold text-xs uppercase px-5 py-2 transition cursor-pointer"
          >
            Saya Mengerti
          </button>
        </div>

      </div>
    </>
  );
}