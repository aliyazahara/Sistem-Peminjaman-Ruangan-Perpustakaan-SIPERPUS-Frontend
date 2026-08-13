import { useEffect, useState, useCallback, useMemo } from "react";
import { 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  CheckCircle, 
  CheckCircle2, 
  XCircle, 
  Users, 
  ChevronDown 
} from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import AddEditRoomModal from "../components/AddEditRoomModal";
import { 
  getRooms, 
  deleteRoom, 
  getFacilities, 
  createFacility, 
  deleteFacility 
} from "../services/api";

// HELPER FUNCTIONS

/** Parse string JSON atau CSV fasilitas menjadi Array */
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

/** Mengambil URL foto pertama untuk thumbnail kartu */
function getFirstPhoto(photoUrl) {
  const defaultPhoto = "https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80";

  if (!photoUrl) return defaultPhoto;

  if (typeof photoUrl === "string") {
    if (photoUrl.trim().startsWith("[")) {
      try {
        const parsed = JSON.parse(photoUrl);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0];
        }
      } catch {
        // Fallback jika gagal parse JSON
      }
    }

    if (photoUrl.includes(",") && !photoUrl.startsWith("data:image")) {
      return photoUrl.split(",")[0].trim();
    }

    return photoUrl;
  }

  return defaultPhoto;
}

// SUB-COMPONENT 1: ROOM CARD

function RoomCard({ room, onEdit, onDelete }) {
  const facilities = parseFacilities(room.facilities);
  const displayPhoto = getFirstPhoto(room.photo_url || room.image || room.photo);

  return (
    <div className="bg-[#E8EAF3] border border-[#14153F] rounded-none overflow-hidden flex flex-col justify-between">
      {/* Gambar Thumbnail & Action Buttons */}
      <div className="relative h-48 bg-gray-100 border-b border-[#14153F]">
        <img
          src={displayPhoto}
          alt={room.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&q=80";
          }}
        />

        {/* Badge Kapasitas */}
        <div className="absolute top-3 left-3">
          <span className="flex items-center gap-1.5 bg-[#14153F] text-[#E8EAF3] px-3 py-1 rounded-none text-[10px] font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            {room.capacity} Orang
          </span>
        </div>

        {/* Tombol Aksi Edit & Hapus */}
        <div className="absolute top-3 right-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(room)}
            className="w-8 h-8 rounded-none bg-[#E8EAF3] border border-[#14153F] flex items-center justify-center text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] transition cursor-pointer"
            title="Edit Ruangan"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(room)}
            className="w-8 h-8 rounded-none bg-[#14153F] text-[#E8EAF3] border border-[#14153F] flex items-center justify-center hover:bg-red-700 transition cursor-pointer"
            title="Hapus Ruangan"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Rincian Nama Ruangan & Fasilitas */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-base font-bold text-[#14153F] mb-3">{room.name}</p>

          <ul className="space-y-2 mb-4">
            {facilities.slice(0, 5).map((facility) => (
              <li key={facility} className="flex items-center gap-2 text-xs text-[#14153F] font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-[#14153F] shrink-0" />
                <span>{facility}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// SUB-COMPONENT 2: FACILITY DRAWER

function FacilityDrawer({ isOpen, onClose, onSave }) {
  const [facilityName, setFacilityName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!facilityName.trim()) return;
    onSave(facilityName.trim());
    setFacilityName("");
  };

  return (
    <>
      {/* Overlay Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-50 transition-opacity duration-200 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer Panel Meluncur dari Kanan */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#E8EAF3] border-l-2 border-[#14153F] z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-[#14153F] bg-[#14153F] text-[#E8EAF3]">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider">Tambah Fasilitas</h2>
            <p className="text-[10px] text-gray-300 mt-0.5">Inventarisasi fasilitas peminjaman.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#E8EAF3] hover:text-gray-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-[#14153F] uppercase tracking-wider mb-2">
              Nama Fasilitas
            </label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              placeholder="Contoh: Sound System, Smart TV..."
              className="w-full border border-[#14153F] rounded-none px-3.5 py-2.5 text-xs font-medium outline-none focus:bg-gray-50 text-[#14153F] placeholder-gray-400 bg-[#E8EAF3]"
              autoFocus
            />
          </div>

          <div className="pt-6 border-t border-[#14153F] flex items-center justify-end gap-2 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#14153F] text-[#14153F] text-xs font-bold uppercase rounded-none hover:bg-gray-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] text-xs font-bold uppercase rounded-none transition cursor-pointer border border-[#14153F]"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// MAIN COMPONENT

/**
 * AdminRuangan
 * 
 * Halaman utama manajemen katalog ruangan dan inventaris master fasilitas perpustakaan.
 */
export default function AdminRuangan() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [masterFacilities, setMasterFacilities] = useState([]);
  const [modalMode, setModalMode] = useState(null);
  const [toast, setToast] = useState(null);

  // Drawer & Dropdown States
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isFacilityDrawerOpen, setIsFacilityDrawerOpen] = useState(false);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Fetch Data Ruangan & Master Fasilitas
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [roomsRes, facilitiesRes] = await Promise.all([
        getRooms(),
        getFacilities(),
      ]);
      setRooms(roomsRes.data?.data || roomsRes.data || []);
      setMasterFacilities(facilitiesRes.data?.data || facilitiesRes.data || []);
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handlers
  const handleAddFacility = async (name) => {
    try {
      await createFacility({ name });
      showToast("success", "Fasilitas berhasil ditambahkan.");
      setIsFacilityDrawerOpen(false);
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal menambahkan fasilitas.");
    }
  };

  const handleRemoveFacility = async (fac) => {
    try {
      await deleteFacility(fac.id);
      showToast("success", "Fasilitas berhasil dihapus.");
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal menghapus fasilitas.");
    }
  };

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Yakin ingin menghapus "${room.name}"?`)) return;
    try {
      await deleteRoom(room.id);
      showToast("success", "Ruangan berhasil dihapus.");
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal menghapus ruangan.");
    }
  };

  const masterFacilityNames = useMemo(
    () => masterFacilities.map((f) => f.name),
    [masterFacilities]
  );

  return (
    <div className="flex bg-[#E8EAF3] min-h-screen pl-64 font-sans text-[#14153F]">
      <AdminSidebar />

      <main className="flex-1 px-8 py-8 min-w-0">
        {/* Header & Button Tambah Data */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6 pb-4 border-b border-[#14153F]">
          <div>
            <h1 className="text-2xl font-black text-[#14153F] tracking-tight uppercase">
              Kelola Katalog Ruangan
            </h1>
            <p className="text-sm font-medium text-gray-600 mt-1">
              Manajemen inventaris dan kapasitas ruang perpustakaan.
            </p>
          </div>

          {/* Button Dropdown Tambah Data */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-none border border-[#14153F] cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Data</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {isDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-52 bg-[#E8EAF3] border border-[#14153F] shadow-none z-30 py-1 rounded-none"
                onClick={() => setIsDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setModalMode("add")}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold uppercase text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] flex items-center gap-2 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Ruangan
                </button>

                <button
                  type="button"
                  onClick={() => setIsFacilityDrawerOpen(true)}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold uppercase text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] flex items-center gap-2 transition cursor-pointer border-t border-[#14153F]"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Fasilitas
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Box Container Master Fasilitas */}
        <div className="bg-[#E8EAF3] border border-[#14153F] p-5 mb-8 rounded-none">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#14153F]/20">
            <h2 className="text-xs font-bold text-[#14153F] uppercase tracking-wider">
              Fasilitas Ruangan
            </h2>
            <span className="text-[10px] font-bold bg-[#14153F] text-[#E8EAF3] px-2.5 py-1 rounded-none uppercase">
              {masterFacilities.length} Fasilitas Aktif
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {masterFacilities.map((facility) => (
              <span
                key={facility.id}
                className="flex items-center gap-2 bg-gray-100 border border-[#14153F] text-[#14153F] text-xs font-semibold px-3 py-1.5 rounded-none"
              >
                {facility.name}
                <button
                  type="button"
                  onClick={() => handleRemoveFacility(facility)}
                  className="cursor-pointer"
                  title="Hapus Fasilitas"
                >
                  <X className="w-3.5 h-3.5 text-[#14153F] hover:text-red-600 transition-colors" />
                </button>
              </span>
            ))}
            {masterFacilities.length === 0 && (
              <p className="text-xs text-gray-500 italic">
                Belum ada fasilitas. Tambahkan via 'Tambah Data'.
              </p>
            )}
          </div>
        </div>

        {/* Grid Katalog Ruangan */}
        {loading ? (
          <p className="text-xs text-gray-500 font-medium text-center py-10">
            Memuat data ruangan...
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onEdit={(target) => setModalMode(target)}
                onDelete={handleDeleteRoom}
              />
            ))}
          </div>
        )}
      </main>

      {/* Drawer Tambah Fasilitas */}
      <FacilityDrawer
        isOpen={isFacilityDrawerOpen}
        onClose={() => setIsFacilityDrawerOpen(false)}
        onSave={handleAddFacility}
      />

      {/* Modal Tambah/Edit Ruangan */}
      {modalMode && (
        <AddEditRoomModal
          room={modalMode === "add" ? null : modalMode}
          masterFacilities={masterFacilityNames}
          onClose={() => setModalMode(null)}
          onSuccess={() => {
            setModalMode(null);
            showToast("success", "Ruangan berhasil disimpan.");
            loadData();
          }}
          onError={(msg) => showToast("error", msg)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-none border border-[#14153F] text-xs font-bold text-[#E8EAF3] ${
            toast.type === "success" ? "bg-[#14153F]" : "bg-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#E8EAF3]" />
          ) : (
            <XCircle className="w-4 h-4 text-[#E8EAF3]" />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}