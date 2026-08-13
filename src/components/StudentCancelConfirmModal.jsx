import { AlertTriangle, X } from "lucide-react";

/**
 * StudentCancelConfirmModal
 * 
 * Komponen modal konfirmasi sisi pemustaka (mahasiswa/dosen) 
 * untuk membatalkan pengajuan reservasi yang masih berstatus pending.
 */
export default function StudentCancelConfirmModal({
  reservation,
  submitting,
  onClose,
  onConfirm,
}) {
  if (!reservation) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 font-sans text-[#1A1A1A]">
      {/* Box Modal Dialog */}
      <div className="bg-white text-[#1A1A1A] border border-[#333483] rounded-none w-full max-w-sm overflow-hidden shadow-lg relative animate-in fade-in duration-150">
        
        {/* Header Modal (Biru UMS) */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#001F4D] bg-[#333483] text-white">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F2B200] shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Konfirmasi Pembatalan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-white hover:text-[#F2B200] cursor-pointer transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-5 text-center">
          <p className="text-xs text-[#1A1A1A] leading-relaxed mb-6 font-medium">
            Apakah Anda yakin ingin membatalkan pengajuan reservasi ini?
          </p>

          {/* Tombol Aksi */}
          <div className="grid grid-cols-2 gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full bg-white border border-[#333483] text-[#333483] hover:bg-gray-100 font-bold text-xs uppercase py-2 rounded-none transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={submitting}
              className="w-full bg-red-600 hover:bg-red-700 border border-red-600 text-white font-bold text-xs uppercase py-2 rounded-none transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Memproses..." : "Ya, Batalkan"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}