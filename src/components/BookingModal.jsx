import { useState, useMemo, useEffect } from "react";
import { X, Building2, Lock, Upload, FileText, Trash2 } from "lucide-react";
import DatePicker from "react-datepicker";
import { createReservation } from "../services/api";
import "react-datepicker/dist/react-datepicker.css";

// CONSTANTS & HELPER FUNCTIONS

/** Generate opsi jam mulai (07:00 - 19:00) */
function generateStartOptions() {
  const options = [];
  for (let h = 7; h <= 19; h++) {
    for (let m of [0, 30]) {
      if (h === 19 && m === 30) continue;
      options.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return options;
}

/** Generate opsi jam selesai (07:30 - 19:30) */
function generateEndOptions() {
  const options = [];
  for (let h = 7; h <= 19; h++) {
    for (let m of [0, 30]) {
      if (h === 7 && m === 0) continue;
      options.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  if (!options.includes("19:30")) {
    options.push("19:30");
  }
  return options;
}

const START_TIME_OPTIONS = generateStartOptions();
const END_TIME_OPTIONS = generateEndOptions();

/** Convert string datetime dari API ke label jam lokal */
function toTimeLabel(dateTimeStr) {
  if (!dateTimeStr) return "";
  const d = new Date(dateTimeStr.replace(" ", "T"));
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

/** Validator untuk membatasi peminjaman hanya pada hari kerja (Senin - Sabtu) */
const isWeekday = (date) => date.getDay() !== 0;

const ACTIVE_STATUSES = ["pending", "disetujui", "digunakan"];

// MAIN COMPONENT

/**
 * BookingModal
 * 
 * Modal pengajuan reservasi ruangan perpustakaan sisi pemustaka.
 * Menyediakan pemilihan tanggal, slot jam, input kontak WhatsApp, deskripsi kebutuhan
 * dan lampiran bukti surat peminjaman (PDF/Gambar).
 */
export default function BookingModal({
  room,
  currentUser,
  initialData = null,
  existingReservations = [],
  onClose,
  onSuccess,
  onError,
}) {
  // STATES
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");
  const [phone, setPhone] = useState("");
  const [kebutuhan, setKebutuhan] = useState("");
  const [suratFile, setSuratFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // EFFECTS & MEMOIZED VALUES
  
  // Menerima data awal jika slot jadwal diklik langsung dari WeeklyScheduler
  useEffect(() => {
    if (initialData) {
      if (initialData.date) setDate(initialData.date);
      if (initialData.startTime) setStartTime(initialData.startTime);
      if (initialData.endTime) setEndTime(initialData.endTime);
    }
  }, [initialData]);

  // Format label tanggal bahasa Indonesia untuk informasi pemustaka
  const dateLabel = useMemo(() => {
    const d = new Date(`${date}T00:00:00`);
    return d.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [date]);

  // Mengambil daftar slot jadwal yang sudah terisi di tanggal yang dipilih
  const bookedSlots = useMemo(() => {
    return existingReservations.filter((r) => {
      const rDate = r.start_time?.slice(0, 10);
      return rDate === date && ACTIVE_STATUSES.includes(r.status);
    });
  }, [existingReservations, date]);

  // Menghitung tanggal batas maksimal reservasi (7 hari operasional ke depan)
  const maxDateObj = useMemo(() => {
    let dateObj = new Date();
    let addedDays = 0;

    while (addedDays < 7) {
      dateObj.setDate(dateObj.getDate() + 1);
      if (dateObj.getDay() !== 0) {
        addedDays++;
      }
    }
    return dateObj;
  }, []);

  // FILE HANDLERS
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      onError?.("Ukuran file surat peminjaman maksimal 5MB!");
      return;
    }

    setSuratFile(file);
    e.target.value = "";
  };

  const handleRemoveFile = () => {
    setSuratFile(null);
  };

  // FORM SUBMISSION HANDLER
  const handleSubmit = async () => {
    const selectedDateObj = new Date(`${date}T00:00:00`);

    if (selectedDateObj.getDay() === 0) {
      onError?.("Tidak dapat melakukan reservasi di hari libur.");
      return;
    }

    if (startTime >= endTime) {
      onError?.("Jam mulai harus lebih awal dari jam selesai.");
      return;
    }

    if (!phone.trim()) {
      onError?.("Mohon isi nomor telepon / WhatsApp terlebih dahulu.");
      return;
    }

    if (!kebutuhan.trim()) {
      onError?.("Mohon isi kebutuhan peminjaman ruangan terlebih dahulu.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("room_id", room.id);
      if (currentUser?.id) {
        formData.append("user_id", currentUser.id);
      }
      formData.append("phone", phone.trim());
      formData.append("start_time", `${date} ${startTime}:00`);
      formData.append("end_time", `${date} ${endTime}:00`);
      formData.append("kebutuhan", kebutuhan.trim());

      if (suratFile && suratFile instanceof File) {
        formData.append("surat_peminjaman", suratFile);
      }

      await createReservation(formData);
      onSuccess?.();
    } catch (err) {
      onError?.(err.friendlyMessage || "Gagal membuat reservasi.");
    } finally {
      setSubmitting(false);
    }
  };

  // RENDER UI
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 font-sans text-[#1A1A1A]">
      <div 
        className="bg-white text-[#1A1A1A] border border-[#333483] w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-lg"
        style={{ scrollbarColor: "#333483 transparent" }}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#001F4D] bg-[#333483] text-white">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              Form Reservasi Ruangan
            </h2>
            <p className="flex items-center gap-1.5 text-[#F2B200] text-[11px] font-bold mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-[#F2B200]" />
              {room?.name?.toUpperCase()}
            </p>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="text-white hover:text-[#F2B200] cursor-pointer p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form Input */}
        <div className="p-5 space-y-5">
          
          {/* Input 1: Identitas Peminjam */}
          <div>
            <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
              Identitas Peminjam (SSO CAS UMS)
            </label>
            <input
              type="text"
              readOnly
              value={`${currentUser?.name || ""} (${currentUser?.cas_username || ""})`}
              className="w-full bg-[#F4F6F9] border border-gray-300 px-3.5 py-2 text-xs font-bold text-[#333483] outline-none cursor-not-allowed"
            />
          </div>

          {/* Input 2: WhatsApp / Telepon */}
          <div>
            <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
              No. WhatsApp / Telepon Aktif <span className="text-red-600">*</span>
            </label>
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-white border border-gray-300 px-3.5 py-2 text-xs text-[#1A1A1A] font-bold outline-none focus:border-[#333483]"
              required
            />
          </div>

          {/* Input 3: Tanggal Reservasi */}
          <div>
            <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
              Tanggal Reservasi
            </label>
            <DatePicker
              selected={new Date(`${date}T00:00:00`)}
              onChange={(d) => {
                if (d) {
                  const year = d.getFullYear();
                  const month = String(d.getMonth() + 1).padStart(2, "0");
                  const day = String(d.getDate()).padStart(2, "0");
                  setDate(`${year}-${month}-${day}`);
                }
              }}
              filterDate={isWeekday}
              minDate={new Date()}
              maxDate={maxDateObj}
              dateFormat="dd/MM/yyyy"
              className="w-full bg-white border border-gray-300 px-3.5 py-2 text-xs text-[#333483] font-bold outline-none cursor-pointer focus:border-[#333483]"
            />
            <p className="text-[11px] text-gray-600 font-semibold mt-1 font-mono">
              {dateLabel}
            </p>
          </div>

          {/* Input 4: Jam Mulai & Selesai */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
                Jam Mulai
              </label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-white border border-gray-300 px-3.5 py-2 text-xs text-[#333483] font-bold outline-none cursor-pointer focus:border-[#333483]"
              >
                {START_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t} className="bg-white text-[#333483] font-bold">
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
                Jam Selesai
              </label>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-white border border-gray-300 px-3.5 py-2 text-xs text-[#333483] font-bold outline-none cursor-pointer focus:border-[#333483]"
              >
                {END_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t} className="bg-white text-[#333483] font-bold">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Input 5: Kebutuhan Peminjaman */}
          <div>
            <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
              Kebutuhan Peminjaman <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              placeholder="Contoh: Diskusi kelompok proyek Web Development..."
              value={kebutuhan}
              onChange={(e) => setKebutuhan(e.target.value)}
              className="w-full bg-white border border-gray-300 p-3 text-xs text-[#1A1A1A] font-medium outline-none resize-none placeholder:text-gray-400 focus:border-[#333483]"
            />
          </div>

          {/* Input 6: Upload Surat Peminjaman (Opsional) */}
          <div>
            <label className="text-[10px] font-bold text-[#333483] uppercase mb-1.5 block tracking-wider">
              Surat Peminjaman <span className="text-gray-400 font-normal lowercase">(opsional)</span>
            </label>

            {!suratFile ? (
              <label className="border border-dashed border-gray-300 hover:border-[#333483] bg-gray-50 hover:bg-white p-3.5 flex flex-col items-center justify-center cursor-pointer transition text-center group">
                <Upload className="w-5 h-5 text-[#333483] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-[#333483] uppercase tracking-wider">
                  Unggah Bukti Surat Peminjaman
                </span>
                <span className="text-[10px] text-gray-500 mt-0.5">
                  Mendukung PDF, PNG, JPG, atau JPEG (Maks 5MB)
                </span>
                <input
                  type="file"
                  accept=".pdf, image/png, image/jpeg, image/jpg"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between p-2.5 bg-[#F4F6F9] border border-[#333483]">
                <div className="flex items-center gap-2 overflow-hidden mr-2">
                  <FileText className="w-4 h-4 text-[#333483] shrink-0" />
                  <span className="text-xs font-bold text-[#333483] truncate">
                    {suratFile.name}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono shrink-0">
                    ({(suratFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-1 text-gray-500 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                  title="Hapus file"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Daftar Slot Terisi pada Tanggal Pilihan */}
          {bookedSlots.length > 0 && (
            <div>
              <label className="text-[10px] font-bold text-gray-600 uppercase mb-1.5 block tracking-wider">
                Jadwal Terisi pada Tanggal Ini
              </label>
              <div className="flex flex-wrap gap-2">
                {bookedSlots.map((r) => (
                  <span
                    key={r.id}
                    className="flex items-center gap-1 bg-[#333483] text-white text-[10px] font-bold font-mono px-2.5 py-1 border border-[#333483] uppercase"
                  >
                    <Lock className="w-3 h-3 text-[#F2B200]" />
                    {toTimeLabel(r.start_time)} - {toTimeLabel(r.end_time)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-200 bg-[#F4F6F9]">
          <button
            type="button"
            onClick={onClose}
            className="text-[#333483] border border-[#333483] bg-white hover:bg-gray-100 font-bold text-xs uppercase px-4 py-2 cursor-pointer transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#F2B200] hover:bg-yellow-400 border border-[#F2B200] text-[#333483] font-bold text-xs uppercase px-5 py-2 transition disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Memproses..." : "Konfirmasi Reservasi"}
          </button>
        </div>
      </div>
    </div>
  );
}