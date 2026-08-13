import { FileText, X, Phone, Download } from "lucide-react";

/**
 * ReservationDetailModal
 * 
 * Modal dialog rincian kebutuhan peminjaman dan tautan berkas surat peminjaman.
 */
export default function ReservationDetailModal({ reservation, onClose }) {
  if (!reservation) return null;

  const suratUrl = reservation.surat_peminjaman || reservation.surat_url;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 font-sans text-[#14153F]">
      <div className="bg-[#E8EAF3] border-2 border-[#14153F] w-full max-w-md shadow-none rounded-none overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#14153F] bg-[#14153F] text-[#E8EAF3]">
          <h3 className="font-bold text-xs uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#E8EAF3]" /> Detail Kebutuhan Peminjaman
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#E8EAF3] hover:text-gray-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-4 text-xs text-[#14153F]">
          {/* Section 1: Pemohon */}
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase">Pemohon</p>
            <p className="text-sm font-bold text-[#14153F] mt-0.5">
              {reservation.user?.name || "Mahasiswa"} ({reservation.user?.cas_username || "-"})
            </p>
            <p className="text-xs font-mono text-[#14153F] font-semibold mt-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-[#14153F]" />{" "}
              {reservation.phone || reservation.user?.phone || "-"}
            </p>
          </div>

          {/* Section 2: Ruangan */}
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase">Ruangan</p>
            <p className="text-xs font-bold text-[#14153F] mt-0.5">
              {reservation.room?.name || "Ruangan Perpustakaan"}
            </p>
          </div>

          {/* Section 3: Deskripsi Kebutuhan */}
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Rincian Kebutuhan</p>
            <div className="bg-gray-50 border border-[#14153F] rounded-none p-3 text-xs text-[#14153F] leading-relaxed font-medium">
              {reservation.kebutuhan || (
                <span className="italic text-gray-500">
                  Peminjam tidak menyertakan rincian kebutuhan.
                </span>
              )}
            </div>
          </div>

          {/* Section 4: Berkas Surat Peminjaman */}
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">Surat Peminjaman</p>
            {suratUrl ? (
              <a
                href={suratUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] px-3 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer border border-[#14153F]"
              >
                <Download className="w-3.5 h-3.5 text-[#F2B200]" />
                <span>Lihat / Unduh Surat</span>
              </a>
            ) : (
              <p className="text-xs italic text-gray-500">
                Pemohon tidak melampirkan surat peminjaman.
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-[#E8EAF3] border-t border-[#14153F] text-right">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] font-bold text-xs px-4 py-2 rounded-none transition cursor-pointer uppercase"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
}