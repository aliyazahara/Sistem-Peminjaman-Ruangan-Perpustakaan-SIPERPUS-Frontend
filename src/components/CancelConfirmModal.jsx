import { AlertTriangle, X } from "lucide-react";

/**
 * CancelConfirmModal
 * 
 * Komponen modal konfirmasi untuk membatalkan pengajuan reservasi di sisi admin.
 */
export default function CancelConfirmModal({
  reservation,
  submitting,
  onClose,
  onConfirm,
  isAdmin = false,
}) {
  if (!reservation) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 font-sans text-[#14153F]">
      <div className="bg-[#E8EAF3] border-2 border-[#14153F] max-w-sm w-full rounded-none shadow-none overflow-hidden relative animate-in fade-in duration-150">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#14153F] bg-[#14153F] text-[#E8EAF3]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#E8EAF3] shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Konfirmasi Pembatalan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-[#E8EAF3] hover:text-gray-300 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-5 text-center">
          <p className="text-xs text-[#14153F] leading-relaxed mb-6 font-medium">
            {isAdmin ? (
              <>
                Apakah Anda yakin ingin membatalkan reservasi atas nama{" "}
                <strong className="font-bold">
                  {reservation.user?.name || "Pemustaka"}
                </strong>
                ?
              </>
            ) : (
              <>Apakah Anda yakin ingin membatalkan reservasi Anda?</>
            )}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-2 border-t border-[#14153F] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 py-2 text-xs font-bold uppercase border border-[#14153F] text-[#14153F] bg-[#E8EAF3] hover:bg-gray-100 rounded-none transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={submitting}
              className="flex-1 py-2 text-xs font-bold uppercase border border-[#14153F] bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] rounded-none transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Memproses..." : "Ya, Batalkan"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}