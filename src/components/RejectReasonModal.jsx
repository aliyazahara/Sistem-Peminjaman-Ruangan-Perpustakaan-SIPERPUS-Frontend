import { useState } from "react";
import { AlertCircle, X } from "lucide-react";

/**
 * RejectReasonModal
 * 
 * Modal pengisian alasan Admin ketika menolak 
 */
export default function RejectReasonModal({
  reservation,
  submitting,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState("");

  // Evaluasi apakah aksi ini merupakan pembatalan (reservasi aktif) atau penolakan awal (pending)
  const isCancel =
    reservation?.status === "disetujui" || reservation?.status === "digunakan";

  // Konfigurasi dinamis teks UI berdasarkan jenis aksi
  const title = isCancel ? "Batalkan Reservasi" : "Tolak Reservasi";
  const actionText = isCancel ? "Batalkan Reservasi" : "Tolak Reservasi";
  const labelText = isCancel
    ? "CATATAN / ALASAN PEMBATALAN"
    : "CATATAN / ALASAN PENOLAKAN";
  const placeholderText = isCancel
    ? "Contoh: Dibatalkan atas permintaan pemohon."
    : "Contoh: Ruangan sedang dalam perbaikan.";

  // HANDLERS
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert("Mohon isi alasan terlebih dahulu.");
      return;
    }
    onConfirm(reason.trim());
  };

  // RENDER UI
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 font-sans text-[#14153F]">
      <div className="bg-[#E8EAF3] border-2 border-[#14153F] max-w-md w-full rounded-none shadow-none overflow-hidden relative animate-in fade-in duration-150">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#14153F] bg-[#14153F] text-[#E8EAF3]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#E8EAF3] shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              {title}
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
        <div className="p-5">
          <p className="text-xs text-[#14153F] leading-relaxed mb-4 font-medium">
            Anda akan {isCancel ? "membatalkan" : "menolak"} reservasi atas nama{" "}
            <strong className="font-bold">
              {reservation?.user?.name || "Pemustaka"}
            </strong>{" "}
            untuk ruangan{" "}
            <strong className="font-bold">
              {reservation?.room?.name || "Perpustakaan"}
            </strong>
            . Mohon isi alasannya di bawah ini.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                {labelText}
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={placeholderText}
                className="w-full border border-[#14153F] rounded-none p-3 text-xs text-[#14153F] font-medium outline-none focus:bg-gray-50 placeholder-gray-400 transition resize-none bg-[#E8EAF3]"
                autoFocus
                required
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-3 border-t border-[#14153F]">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 text-xs font-bold uppercase border border-[#14153F] text-[#14153F] bg-[#E8EAF3] hover:bg-gray-100 rounded-none transition cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-bold uppercase border border-[#14153F] bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] rounded-none transition cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Memproses..." : actionText}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}