import { useState, useEffect } from "react";
import { X, Upload, Trash2 } from "lucide-react";
import { createRoom, updateRoom } from "../services/api";

// HELPER FUNCTIONS
function parseFacilities(facilities) {
  if (!facilities) return [];
  if (Array.isArray(facilities)) return facilities;
  try {
    const parsed = JSON.parse(facilities);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return facilities.split(",").map((f) => f.trim()).filter(Boolean);
  }
}

function parsePhotos(photoUrl) {
  if (!photoUrl) return [];
  if (Array.isArray(photoUrl)) return photoUrl;
  try {
    const parsed = JSON.parse(photoUrl);
    return Array.isArray(parsed) ? parsed : [photoUrl];
  } catch {
    return [photoUrl];
  }
}

// MAIN COMPONENT
export default function AddEditRoomModal({
  room,
  masterFacilities = [],
  onClose,
  onSuccess,
  onError,
}) {
  const isEdit = !!room;

  // STATES
  const [name, setName] = useState(room?.name || "");
  const [capacity, setCapacity] = useState(room?.capacity || 0);
  const [photos, setPhotos] = useState(() => parsePhotos(room?.photo_url || room?.image));
  const [selectedFacilities, setSelectedFacilities] = useState(() => parseFacilities(room?.facilities));
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // EFFECTS & ANIMATIONS
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  // EVENT HANDLERS
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (photos.length + files.length > 5) {
      onError?.("Maksimal mengunggah 5 foto per ruangan!");
      return;
    }

    const promises = files.map((file) => {
      return new Promise((resolve, reject) => {
        if (file.size > 2 * 1024 * 1024) {
          reject(`File ${file.name} melebihi ukuran maksimal 2MB!`);
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = () => reject("Gagal membaca file gambar.");
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises)
      .then((newBase64Images) => {
        setPhotos((prev) => [...prev, ...newBase64Images].slice(0, 5));
      })
      .catch((err) => {
        onError?.(typeof err === "string" ? err : "Gagal memproses gambar.");
      });

    e.target.value = "";
  };

  const handleRemovePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleFacility = (facility) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!name.trim() || !capacity) {
      onError?.("Nama ruangan dan kapasitas wajib diisi.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        capacity: Number(capacity),
        status: "tersedia",
        facilities: JSON.stringify(selectedFacilities),
        photo_url: JSON.stringify(photos),
      };

      if (isEdit) {
        await updateRoom(room.id, payload);
      } else {
        await createRoom(payload);
      }

      onSuccess?.();
    } catch (err) {
      onError?.(err.friendlyMessage || "Gagal menyimpan ruangan.");
    } finally {
      setSubmitting(false);
    }
  };

  // RENDER UI
  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans text-[#14153F]">
      {/* Overlay Background */}
      <div
        className={`fixed inset-0 bg-black/60 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Slide Drawer (Right Panel) */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-xl bg-[#E8EAF3] border-l-2 border-[#14153F] transform transition-transform duration-300 ease-in-out flex flex-col z-50 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#14153F] bg-[#14153F] text-[#E8EAF3]">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider">
              {isEdit ? "Edit Ruangan" : "Tambah Ruangan"}
            </h2>
            <p className="text-[10px] text-gray-300 mt-0.5">
              Isi detail informasi inventaris ruangan perpustakaan
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-[#E8EAF3] hover:text-gray-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-6 overflow-y-auto">
          
          {/* Section 1: Nama & Kapasitas Ruangan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#14153F] uppercase mb-2 block tracking-wider">
                Nama Ruangan
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Ruang Diskusi A"
                className="w-full border border-[#14153F] rounded-none px-3.5 py-2.5 text-xs font-medium outline-none focus:bg-gray-50 text-[#14153F] placeholder-gray-400 bg-[#E8EAF3]"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#14153F] uppercase mb-2 block tracking-wider">
                Kapasitas Maksimal (Orang)
              </label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="0"
                className="w-full border border-[#14153F] rounded-none px-3.5 py-2.5 text-xs font-medium outline-none focus:bg-gray-50 text-[#14153F] placeholder-gray-400 bg-[#E8EAF3]"
                required
              />
            </div>
          </div>

          {/* Section 2: Fasilitas Ruangan */}
          <div>
            <label className="text-xs font-bold text-[#14153F] uppercase mb-2 block tracking-wider">
              Fasilitas Ruangan
            </label>
            <div className="flex flex-wrap gap-2">
              {masterFacilities.map((facility) => {
                const isActive = selectedFacilities.includes(facility);
                return (
                  <button
                    key={facility}
                    type="button"
                    onClick={() => toggleFacility(facility)}
                    className={`px-3 py-1.5 rounded-none text-xs font-bold uppercase border transition cursor-pointer ${
                      isActive
                        ? "bg-[#14153F] border-[#14153F] text-[#E8EAF3]"
                        : "bg-[#E8EAF3] border-[#14153F] text-[#14153F] hover:bg-gray-100"
                    }`}
                  >
                    {facility}
                  </button>
                );
              })}
              {masterFacilities.length === 0 && (
                <p className="text-xs text-gray-500 italic">
                  Belum ada Master Fasilitas.
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Upload Foto Ruangan */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[#14153F] uppercase block tracking-wider">
                Foto Ruangan (Maks. 5 Foto)
              </label>
              <span className="text-xs font-mono font-bold text-gray-500">
                {photos.length}/5 Foto
              </span>
            </div>

            <div className="space-y-3">
              {/* Box Upload Foto */}
              {photos.length < 5 && (
                <label className="border border-dashed border-[#14153F] hover:bg-gray-50 rounded-none p-4 flex flex-col items-center justify-center cursor-pointer transition text-center">
                  <Upload className="w-5 h-5 text-[#14153F] mb-1" />
                  <span className="text-xs font-bold text-[#14153F] uppercase tracking-wider">
                    {photos.length > 0
                      ? "+ Tambah Foto dari Perangkat..."
                      : "Pilih Foto dari Perangkat..."}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-0.5 font-medium">
                    Mendukung JPG, PNG, atau WEBP (Maks 2MB per foto)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleImageUpload}
                    disabled={photos.length >= 5}
                    className="hidden"
                  />
                </label>
              )}

              {/* Grid Preview Foto */}
              {photos.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
                  {photos.map((imgSrc, idx) => (
                    <div
                      key={idx}
                      className="relative w-full h-16 rounded-none border border-[#14153F] overflow-hidden bg-gray-100 group"
                    >
                      <img
                        src={imgSrc}
                        alt={`preview-${idx}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1 right-1 bg-[#14153F] text-[#E8EAF3] p-1 rounded-none hover:bg-red-700 transition cursor-pointer"
                        title="Hapus Foto"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Footer Buttons */}
          <div className="pt-6 border-t border-[#14153F] flex items-center justify-end gap-2 mt-auto">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-4 py-2 border border-[#14153F] text-[#14153F] text-xs font-bold uppercase rounded-none hover:bg-gray-100 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] text-xs font-bold uppercase rounded-none transition cursor-pointer border border-[#14153F] disabled:opacity-50"
            >
              {submitting ? "Menyimpan..." : "Simpan Ruangan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}