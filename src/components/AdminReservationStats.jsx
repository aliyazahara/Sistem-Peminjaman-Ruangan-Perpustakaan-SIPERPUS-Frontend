import { Clock, CalendarCheck, Users, XSquare } from "lucide-react";

/**
 * AdminReservationStats
 * 
 * Komponen ringkasan 4 statistik data reservasi untuk dashboard admin.
 */
export default function AdminReservationStats({ stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Stat 1: Pending */}
      <div className="bg-[#E8EAF3] p-4 border border-[#14153F] flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Menunggu Validasi
          </p>
          <h3 className="text-2xl font-black text-[#14153F] mt-1">
            {stats.pending}
          </h3>
          <p className="text-[11px] font-bold text-[#14153F] mt-0.5">
            Perlu Tindakan
          </p>
        </div>
        <div className="w-10 h-10 border border-[#14153F] bg-[#14153F] text-[#E8EAF3] flex items-center justify-center rounded-none">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* Stat 2: Aktif */}
      <div className="bg-[#E8EAF3] p-4 border border-[#14153F] flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Reservasi Aktif
          </p>
          <h3 className="text-2xl font-black text-[#14153F] mt-1">
            {stats.active}
          </h3>
          <p className="text-[11px] font-medium text-gray-600 mt-0.5">
            Disetujui & Digunakan
          </p>
        </div>
        <div className="w-10 h-10 border border-[#14153F] bg-gray-100 text-[#14153F] flex items-center justify-center rounded-none">
          <CalendarCheck className="w-5 h-5" />
        </div>
      </div>

      {/* Stat 3: Total 30 Hari */}
      <div className="bg-[#E8EAF3] p-4 border border-[#14153F] flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Total Peminjaman
          </p>
          <h3 className="text-2xl font-black text-[#14153F] mt-1">
            {stats.month}
          </h3>
          <p className="text-[11px] font-medium text-gray-500 mt-0.5">
            30 Hari terakhir
          </p>
        </div>
        <div className="w-10 h-10 border border-[#14153F] bg-gray-100 text-[#14153F] flex items-center justify-center rounded-none">
          <Users className="w-5 h-5" />
        </div>
      </div>

      {/* Stat 4: Ditolak / Dibatalkan */}
      <div className="bg-[#E8EAF3] p-4 border border-[#14153F] flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Ditolak / Dibatalkan
          </p>
          <h3 className="text-2xl font-black text-[#14153F] mt-1">
            {stats.rejected}
          </h3>
          <p className="text-[11px] font-medium text-gray-500 mt-0.5">
            Riwayat pembatalan
          </p>
        </div>
        <div className="w-10 h-10 border border-[#14153F] bg-gray-100 text-[#14153F] flex items-center justify-center rounded-none">
          <XSquare className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}