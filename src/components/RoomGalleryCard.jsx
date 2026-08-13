import { useState, useEffect, useMemo } from "react";
import {
  Snowflake,
  MonitorPlay,
  Wifi,
  Plug,
  Tv,
  PenLine,
  Volume2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

// HELPER FUNCTIONS & CONSTANTS

const ICON_MAP = [
  { keys: ["ac", "central"], icon: Snowflake },
  { keys: ["lcd", "projector", "proyektor"], icon: MonitorPlay },
  { keys: ["wifi"], icon: Wifi },
  { keys: ["colokan", "plug"], icon: Plug },
  { keys: ["tv"], icon: Tv },
  { keys: ["whiteboard", "papan tulis", "papan"], icon: PenLine },
  { keys: ["sound"], icon: Volume2 },
];

/** Mencari ikon fasilitas yang sesuai berdasarkan kata kunci nama fasilitas */
export function getFacilityIcon(name = "") {
  const lower = name.toLowerCase();
  const found = ICON_MAP.find((entry) =>
    entry.keys.some((key) => lower.includes(key))
  );
  return found ? found.icon : CheckCircle2;
}

/** Parse string/array fasilitas dari database ke bentuk Array */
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

/** Parse string JSON / comma-separated foto dari database menjadi Array URL */
function parseImages(room) {
  const defaultPhoto =
    "https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80";
  const rawPhotos = room?.photo_url || room?.images || room?.photo;

  if (!rawPhotos) return [defaultPhoto];

  if (Array.isArray(rawPhotos)) {
    return rawPhotos.length > 0 ? rawPhotos.slice(0, 5) : [defaultPhoto];
  }

  try {
    const parsed = JSON.parse(rawPhotos);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, 5);
    }
  } catch {
    if (typeof rawPhotos === "string" && rawPhotos.includes(",")) {
      return rawPhotos.split(",").map((img) => img.trim()).slice(0, 5);
    }
  }

  return [rawPhotos];
}

// MAIN COMPONENT

/**
 * RoomGalleryCard
 * 
 * Komponen rincian fasilitas ruangan perpustakaan.
 */
export default function RoomGalleryCard({ room }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Memoize data fasilitas dan foto agar tidak dirender ulang secara tidak perlu
  const facilities = useMemo(() => parseFacilities(room?.facilities), [room?.facilities]);
  const images = useMemo(() => parseImages(room), [room]);

  // Effect Auto-play Slide Foto
  useEffect(() => {
    if (images.length <= 1 || isLightboxOpen) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(timer);
  }, [images.length, isLightboxOpen]);

  if (!room) return null;

  // HANDLERS
  const handlePrev = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  // RENDER UI
  return (
    <>
      {/* 1. KARTU PREVIEW RUANGAN & SLIDER (SIDEBAR) */}
      <div
        onClick={() => setIsLightboxOpen(true)}
        className="relative bg-[#001F4D] group cursor-pointer overflow-hidden border border-white/20 shadow-none font-sans text-white"
      >
        {/* Slider Gambar */}
        <div
          className="flex w-full h-auto transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`${room.name} - foto ${idx + 1}`}
              className="w-full h-auto min-h-[220px] max-h-[300px] object-cover flex-shrink-0"
            />
          ))}
        </div>

        {/* Overlay Informasi Teks */}
        <div className="absolute inset-0 bg-[#333483]/90 p-3.5 flex flex-col justify-start gap-2 transition-opacity duration-300 group-hover:opacity-0 pointer-events-none z-10">
          {/* Header Ruangan */}
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider leading-snug">
              {room.name}
            </h3>
            <p className="text-[10px] text-[#F2B200] font-medium">
              {room.location ? `${room.location} • ` : ""}Kapasitas {room.capacity} Orang
            </p>
          </div>

          {/* Daftar Fasilitas */}
          <div className="space-y-1 pt-1.5 border-t border-white/20">
            <p className="text-[9px] font-bold tracking-wider text-gray-300 uppercase">
              FASILITAS
            </p>

            <div className="flex flex-col gap-1">
              {facilities.map((facility) => {
                const Icon = getFacilityIcon(facility);
                return (
                  <div key={facility} className="flex items-center gap-1.5 text-white">
                    <Icon className="w-3 h-3 text-[#F2B200] shrink-0" />
                    <span className="text-[11px] font-semibold">{facility}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tombol Navigasi Panah Slider (Sidebar) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-[#333483] hover:bg-[#F2B200] hover:text-[#333483] text-white p-1 border border-white/30 transition opacity-0 group-hover:opacity-100 cursor-pointer z-20"
              title="Foto Sebelumnya"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#333483] hover:bg-[#F2B200] hover:text-[#333483] text-white p-1 border border-white/30 transition opacity-0 group-hover:opacity-100 cursor-pointer z-20"
              title="Foto Selanjutnya"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* 2. POPUP LIGHTBOX FULLSCREEN PREVIEW */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 transition-opacity animate-in fade-in duration-200 font-sans text-white"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Tombol Close Lightbox */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-5 right-5 w-9 h-9 bg-black border border-white/40 hover:bg-white hover:text-black text-white flex items-center justify-center transition cursor-pointer z-50"
            title="Tutup (Esc)"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Content Box */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] flex flex-col items-center justify-center overflow-hidden border border-white/20 bg-black"
          >
            <div
              className="flex w-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {images.map((img, idx) => (
                <div key={idx} className="w-full flex-shrink-0 flex justify-center">
                  <img
                    src={img}
                    alt={`${room.name} preview`}
                    className="max-w-full max-h-[80vh] object-contain shadow-none"
                  />
                </div>
              ))}
            </div>

            {/* Indicator Caption */}
            <div className="mt-3 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 bg-black px-3.5 py-1.5 border border-white/20 z-10">
              <span>{room.name}</span>
              <span className="text-[#F2B200] text-[10px] font-mono">
                ({currentIndex + 1} / {images.length})
              </span>
            </div>
          </div>

          {/* Tombol Navigasi Lightbox */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-black hover:bg-white hover:text-black text-white flex items-center justify-center transition cursor-pointer border border-white/40 z-50"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-black hover:bg-white hover:text-black text-white flex items-center justify-center transition cursor-pointer border border-white/40 z-50"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}