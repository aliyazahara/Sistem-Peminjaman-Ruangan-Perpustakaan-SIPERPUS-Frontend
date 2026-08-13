import { useEffect, useState, useMemo, useCallback } from "react";
import { 
  FileDown, 
  Search, 
  CheckCircle2, 
  XCircle, 
  CheckCircle, 
  ArrowUpDown,
  Phone
} from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import AdminReservationStats from "../components/AdminReservationStats";
import ReservationDetailModal from "../components/ReservationDetailModal";
import RejectReasonModal from "../components/RejectReasonModal";
import CancelConfirmModal from "../components/CancelConfirmModal";
import { getAdminReservations, updateReservationStatus } from "../services/api";

const TABS = [
  { key: "semua", label: "Semua" },
  { key: "pending", label: "Menunggu Persetujuan" },
  { key: "disetujui", label: "Disetujui/Digunakan" },
  { key: "selesai_ditolak", label: "Selesai/Ditolak/Dibatalkan" },
];

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-700 border border-amber-300",
  disetujui: "bg-emerald-100 text-emerald-700 border border-emerald-300",
  digunakan: "bg-gray-800 text-[#E8EAF3] border border-[#14153F]",
  selesai: "bg-[#E8EAF3] text-[#14153F] border border-[#14153F]",
  ditolak: "bg-gray-100 text-gray-500 border border-gray-300 line-through",
  dibatalkan: "bg-gray-100 text-gray-400 border border-gray-300 italic",
};

const ROWS_PER_PAGE = 10;

function formatDateTime(dateStr, timeType) {
  if (!dateStr) return "-";
  const d = new Date(dateStr.replace(" ", "T"));
  if (timeType === "date")
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export default function AdminReservasi() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("semua");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Targets for Modals
  const [rejectTarget, setRejectTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [selectedKebutuhan, setSelectedKebutuhan] = useState(null);

  // Filter States
  const [dateFilter, setDateFilter] = useState("semua");
  const [sortOrder, setSortOrder] = useState("terbaru");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminReservations();
      setReservations(res.data?.data || res.data || []);
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal memuat data reservasi.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Kalkulasi Statistik Data
  const stats = useMemo(() => {
    const pendingCount = reservations.filter((r) => r.status === "pending").length;
    const activeCount = reservations.filter((r) => ["disetujui", "digunakan"].includes(r.status)).length;
    const rejectedOrCanceledCount = reservations.filter((r) => ["ditolak", "dibatalkan"].includes(r.status)).length;

    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const monthCount = reservations.filter((r) => {
      if (!r.start_time) return false;
      const resDate = new Date(r.start_time.replace(" ", "T"));
      return resDate >= thirtyDaysAgo;
    }).length;

    return {
      pending: pendingCount,
      active: activeCount,
      month: monthCount,
      rejected: rejectedOrCanceledCount,
    };
  }, [reservations]);

  // Filter & Sorting Data
  const filtered = useMemo(() => {
    let data = [...reservations];

    // 1. Tab Status
    if (activeTab === "pending") {
      data = data.filter((r) => r.status === "pending");
    } else if (activeTab === "disetujui") {
      data = data.filter((r) => ["disetujui", "digunakan"].includes(r.status));
    } else if (activeTab === "selesai_ditolak") {
      data = data.filter((r) => ["selesai", "ditolak", "dibatalkan"].includes(r.status));
    }

    // 2. Rentang Tanggal
    const now = new Date();
    data = data.filter((r) => {
      if (!r.start_time) return false;
      const resDate = new Date(r.start_time.replace(" ", "T"));

      if (dateFilter === "hari_ini") {
        return resDate.toDateString() === now.toDateString();
      }
      if (dateFilter === "bulan_ini") {
        return (
          resDate.getMonth() === now.getMonth() &&
          resDate.getFullYear() === now.getFullYear()
        );
      }
      if (dateFilter === "kustom" && customStartDate && customEndDate) {
        const start = new Date(`${customStartDate}T00:00:00`);
        const end = new Date(`${customEndDate}T23:59:59`);
        return resDate >= start && resDate <= end;
      }
      return true;
    });

    // 3. Search Query
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (r) =>
          r.user?.name?.toLowerCase().includes(q) ||
          r.user?.cas_username?.toLowerCase().includes(q) ||
          r.phone?.toLowerCase().includes(q) ||
          r.room?.name?.toLowerCase().includes(q) ||
          r.kebutuhan?.toLowerCase().includes(q)
      );
    }

    // 4. Sorting
    data.sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at.replace(" ", "T")) : new Date(a.id);
      const dateB = b.created_at ? new Date(b.created_at.replace(" ", "T")) : new Date(b.id);
      return sortOrder === "terbaru" ? dateB - dateA || b.id - a.id : dateA - dateB || a.id - b.id;
    });

    return data;
  }, [reservations, activeTab, dateFilter, sortOrder, customStartDate, customEndDate, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paginated = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  // Status Action Handlers
  const handleApprove = async (r) => {
    setActionLoading(true);
    try {
      await updateReservationStatus(r.id, { status: "disetujui" });
      showToast("success", "Reservasi berhasil disetujui.");
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal menyetujui reservasi.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (reason) => {
    if (!rejectTarget) return;
    setActionLoading(true);
    try {
      await updateReservationStatus(rejectTarget.id, {
        status: "ditolak",
        catatan: reason,
      });
      showToast("success", "Reservasi berhasil ditolak.");
      setRejectTarget(null);
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal menolak reservasi.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteCancel = async () => {
    if (!cancelTarget) return;
    setActionLoading(true);
    try {
      await updateReservationStatus(cancelTarget.id, {
        status: "dibatalkan",
        catatan: "Dibatalkan oleh admin atas permintaan pemohon.",
      });
      showToast("success", "Reservasi berhasil dibatalkan.");
      setCancelTarget(null);
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal membatalkan reservasi.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = async (r) => {
    setActionLoading(true);
    try {
      await updateReservationStatus(r.id, { status: "digunakan" });
      showToast("success", "Check-in berhasil dicatat. Status kini: Digunakan.");
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal melakukan check-in.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinish = async (r) => {
    if (!window.confirm("Tandai penggunaan ruangan ini sebagai Selesai?")) return;
    setActionLoading(true);
    try {
      await updateReservationStatus(r.id, { status: "selesai" });
      showToast("success", "Reservasi telah diselesaikan. Ruangan kembali tersedia.");
      loadData();
    } catch (err) {
      showToast("error", err.friendlyMessage || "Gagal mengubah status menjadi selesai.");
    } finally {
      setActionLoading(false);
    }
  };

  const exportCSV = () => {
    if (filtered.length === 0) {
      showToast("error", "Tidak ada data reservasi pada periode ini untuk diexport.");
      return;
    }

    const header = ["ID", "Nama Pemohon", "NIM", "No. Telp", "Ruangan", "Kebutuhan", "Tanggal", "Jam Mulai", "Jam Selesai", "Status"];
    const rows = filtered.map((r) => [
      r.id,
      `"${r.user?.name || '-'}"`,
      r.user?.cas_username || '-',
      `"${r.phone || '-'}"`,
      `"${r.room?.name || '-'}"`,
      `"${r.kebutuhan || '-'}"`,
      formatDateTime(r.start_time, "date"),
      formatDateTime(r.start_time, "time"),
      formatDateTime(r.end_time, "time"),
      r.status,
    ]);
    const csvContent = [header, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-reservasi-${dateFilter}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", `Berhasil mengunduh ${filtered.length} data laporan CSV.`);
  };

  return (
    <div className="flex bg-[#E8EAF3] min-h-screen pl-64 font-sans text-[#14153F]">
      <AdminSidebar />

      <main className="flex-1 px-8 py-8 min-w-0">
        {/* Header Dashboard */}
        <div className="mb-6 pb-4 border-b border-[#14153F]">
          <h1 className="text-2xl font-black text-[#14153F] tracking-tight uppercase">
            Kelola Reservasi
          </h1>
          <p className="text-sm font-medium text-gray-600 mt-1">
            Sistem validasi & pemantauan peminjaman ruangan perpustakaan.
          </p>
        </div>

        {/* 1. Sub-Komponen Kartu Statistik */}
        <AdminReservationStats stats={stats} />

        {/* 2. Tab Filters */}
        <div className="flex items-center gap-6 border-b border-[#14153F] mb-5">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setActiveTab(t.key);
                setPage(1);
              }}
              className={`pb-3 text-xs font-bold tracking-wider uppercase transition border-b-2 cursor-pointer ${
                activeTab === t.key
                  ? "border-[#14153F] text-[#14153F]"
                  : "border-transparent text-gray-400 hover:text-[#14153F]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 3. Search Bar & Filter Options */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-5">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-[#14153F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari NIM, Nama, No. Telp, atau Ruangan..."
              className="w-full border border-[#14153F] rounded-none pl-9 pr-4 py-2 text-xs font-medium outline-none focus:bg-gray-50 text-[#14153F] placeholder-gray-500 bg-[#E8EAF3]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter Urutan Data */}
            <div className="flex items-center border border-[#14153F] px-2 py-1.5 bg-[#E8EAF3] text-xs font-bold text-[#14153F]">
              <ArrowUpDown className="w-3.5 h-3.5 mr-1.5 text-[#14153F]" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#14153F] outline-none cursor-pointer"
              >
                <option value="terbaru">Urutan: Paling Baru</option>
                <option value="terlama">Urutan: Paling Lama</option>
              </select>
            </div>

            {/* Filter Periode Tanggal */}
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="border border-[#14153F] rounded-none px-3 py-2 text-xs font-bold text-[#14153F] bg-[#E8EAF3] outline-none cursor-pointer"
            >
              <option value="semua">Periode: Semua Riwayat</option>
              <option value="hari_ini">Periode: Hari Ini</option>
              <option value="bulan_ini">Periode: Bulan Ini</option>
              <option value="kustom">Periode: Kustom Tanggal</option>
            </select>

            {dateFilter === "kustom" && (
              <div className="flex items-center gap-1.5 text-xs">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="border border-[#14153F] rounded-none px-2 py-1.5 bg-[#E8EAF3] text-[#14153F] text-xs font-medium outline-none"
                />
                <span className="text-[#14153F] font-bold">s/d</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="border border-[#14153F] rounded-none px-2 py-1.5 bg-[#E8EAF3] text-[#14153F] text-xs font-medium outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={exportCSV}
              className="flex items-center gap-2 bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] rounded-none px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition"
            >
              <FileDown className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* 4. Tabel Data Reservasi */}
        <div className="bg-[#E8EAF3] border border-[#14153F] rounded-none overflow-hidden">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[#14153F] text-[#E8EAF3] text-xs font-bold uppercase tracking-wider border-b border-[#14153F]">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Pemohon</th>
                <th className="px-5 py-3">Ruangan & Kebutuhan</th>
                <th className="px-5 py-3">Tanggal & Waktu</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14153F]/20 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500 font-medium">
                    Memuat data...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500 font-medium">
                    Tidak ada data reservasi.
                  </td>
                </tr>
              ) : (
                paginated.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[#14153F] font-bold">#{r.id}</td>
                    
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#14153F] text-xs">{r.user?.name || "Mahasiswa"}</p>
                      <p className="text-[11px] text-gray-500 font-mono">{r.user?.cas_username || "-"}</p>
                      <p className="text-[11px] font-mono text-[#14153F] font-semibold mt-0.5 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[#14153F]" /> {r.phone || r.user?.phone || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="text-[#14153F] font-bold leading-tight">
                        {r.room?.name || "Ruangan Perpustakaan"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedKebutuhan(r)}
                        className="text-[11px] text-[#14153F] hover:underline font-semibold cursor-pointer block mt-1"
                      >
                        [ Lihat Kebutuhan ]
                      </button>
                    </td>

                    <td className="px-5 py-3.5 text-[#14153F]">
                      <span className="font-semibold">{formatDateTime(r.start_time, "date")}</span>
                      <br />
                      <span className="text-[11px] text-gray-600 font-mono">
                        {formatDateTime(r.start_time, "time")} - {formatDateTime(r.end_time, "time")}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-none uppercase tracking-wider inline-block ${
                          STATUS_BADGE[r.status] || "bg-[#E8EAF3] text-[#14153F] border border-[#14153F]"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      {r.status === "pending" && (
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleApprove(r)}
                            className="bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] text-[11px] font-bold px-3 py-1.5 rounded-none disabled:opacity-50 cursor-pointer uppercase border border-[#14153F]"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => setRejectTarget(r)}
                            className="bg-[#E8EAF3] hover:bg-gray-100 text-[#14153F] text-[11px] font-bold px-3 py-1.5 rounded-none disabled:opacity-50 cursor-pointer uppercase border border-[#14153F]"
                          >
                            Tolak
                          </button>
                        </div>
                      )}

                      {r.status === "disetujui" && (
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleCheckIn(r)}
                            className="bg-[#14153F] text-[#E8EAF3] hover:bg-gray-800 text-[11px] font-bold px-3 py-1.5 rounded-none disabled:opacity-50 cursor-pointer uppercase border border-[#14153F]"
                          >
                            Check-in
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => setCancelTarget(r)}
                            className="bg-[#E8EAF3] text-[#14153F] hover:bg-gray-100 text-[11px] font-bold px-3 py-1.5 rounded-none disabled:opacity-50 cursor-pointer uppercase border border-[#14153F]"
                          >
                            Batalkan
                          </button>
                        </div>
                      )}

                      {r.status === "digunakan" && (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleFinish(r)}
                          className="bg-[#14153F] hover:bg-gray-800 text-[#E8EAF3] text-[11px] font-bold px-3 py-1.5 rounded-none disabled:opacity-50 cursor-pointer inline-flex items-center gap-1 uppercase border border-[#14153F]"
                        >
                          <CheckCircle className="w-3 h-3" /> Selesai
                        </button>
                      )}

                      {["selesai", "ditolak", "dibatalkan"].includes(r.status) && (
                        <span className="text-xs text-gray-400 font-mono italic">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#14153F] bg-[#E8EAF3] text-xs font-medium text-[#14153F]">
            <p>
              Menampilkan {filtered.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1} -{" "}
              {Math.min(page * ROWS_PER_PAGE, filtered.length)} dari {filtered.length} data
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-[#14153F] text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#14153F] cursor-pointer rounded-none font-bold"
              >
                ‹ Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(0, 5)
                .map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-2.5 py-1 border border-[#14153F] text-xs font-bold cursor-pointer rounded-none ${
                      p === page ? "bg-[#14153F] text-[#E8EAF3]" : "bg-[#E8EAF3] text-[#14153F] hover:bg-gray-100"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-[#14153F] text-[#14153F] hover:bg-[#14153F] hover:text-[#E8EAF3] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#14153F] cursor-pointer rounded-none font-bold"
              >
                Next ›
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* 5. Sub-Komponen Modal Detail Kebutuhan & Surat */}
      <ReservationDetailModal
        reservation={selectedKebutuhan}
        onClose={() => setSelectedKebutuhan(null)}
      />

      {/* 6. Modal Dukungan (Reject & Cancel) */}
      {rejectTarget && (
        <RejectReasonModal
          reservation={rejectTarget}
          submitting={actionLoading}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleReject}
        />
      )}

      {cancelTarget && (
        <CancelConfirmModal
          reservation={cancelTarget}
          submitting={actionLoading}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleExecuteCancel}
          isAdmin={true}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-none border border-[#14153F] shadow-none text-xs font-bold text-[#E8EAF3] ${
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