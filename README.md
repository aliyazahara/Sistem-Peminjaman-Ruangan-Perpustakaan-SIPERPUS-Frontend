# 🏛️ SIPERPUS - Sistem Peminjaman Ruangan Perpustakaan UMS (Frontend)

<p align="center">
  <img src="https://img.shields.io/badge/React-18.x-blue?logo=react" alt="React Badge" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite" alt="Vite Badge" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.x-38BDF8?logo=tailwind-css" alt="Tailwind Badge" />
  <img src="https://img.shields.io/badge/Lucide_Icons-0.300+-orange" alt="Lucide Badge" />
  <img src="https://img.shields.io/badge/Architecture-Decoupled_SPA-green" alt="Architecture Badge" />
</p>

> 🔗 **Arsitektur Sistem Proyek**
>
> Proyek **SIPERPUS** dikembangkan dengan arsitektur *decoupled* (terpisah):
>
> * 🔵 **Frontend (React Single Page Application):** Repositori saat ini
> * 🟢 **Backend (Laravel RESTful API):** [Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Backend](https://github.com/aliyazahara/Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Backend)

---

## 📌 Deskripsi Proyek

**SIPERPUS Frontend** adalah antarmuka berbasis web (*Single Page Application*) yang dirancang untuk mengelola alur peminjaman dan reservasi ruang diskusi di Perpustakaan Universitas Muhammadiyah Surakarta (UMS).

Aplikasi ini berinteraksi langsung dengan **Laravel REST API** untuk menyajikan data jadwal secara *real-time*, melakukan validasi ketersediaan ruangan, serta menyediakan dasbor manajemen khusus administrator perpustakaan dengan antarmuka yang responsif, cepat, dan modern.

---

## ✨ Fitur Utama Antarmuka (UI/UX)

### 👨‍🎓 Panel Pemustaka (Mahasiswa / Dosen)

* **Penjadwalan Interaktif (Weekly Scheduler):** Tampilan matriks ketersediaan jam operasional ruangan secara mingguan.
* **Formulir Pengajuan Reservasi:** Pengisian data peminjaman, estimasi peserta, serta modul upload lampiran surat peminjaman.
* **Katalog Ruangan:** Pemilihan ruangan berdasarkan kapasitas, fasilitas, dan foto preview galeri.
* **Real-time Status Notification:** Floating badge dan notifikasi indikator status pengajuan reservasi (*Pending*, *Disetujui*, *Ditolak*).

### 🛡️ Panel Administrator Perpustakaan

* **Dashboard Monitoring:** Ringkasan statistik peminjaman aktif, total ruangan, dan reservasi pending.
* **Validasi Aksi Cepat:** Pengelolaan persetujuan status reservasi (*Setujui*, *Tolak dengan Alasan*, *Check-in*, *Selesai*).
* **Master Ruangan & Fasilitas:** Pengelolaan informasi katalog ruangan, foto preview, dan inventaris fasilitas.
* **Export Laporan CSV:** Modul pengunduhan riwayat transaksi reservasi berdasarkan rentang tanggal.

---

## 🛠️ Tech Stack & Dependencies

* **Core Framework:** React.js v18 dengan Vite
* **Styling Framework:** Tailwind CSS
* **Iconography:** Lucide React
* **State Management:** React Hooks (`useState`, `useEffect`, `useCallback`)
* **API Communication:** Fetch API / Axios
* **Architecture:** Decoupled SPA
* **Backend:** Laravel RESTful API

### 🎨 Color Palette

Palet warna antarmuka disesuaikan dengan identitas visual UMS:

* **Navy:** `#333483`
* **Gold:** `#F2B200`

---

## 🚀 Petunjuk Memulai (Local Development)

### 📋 Prasyarat Sistem

Pastikan perangkat telah memiliki:

* **Node.js:** v18.x atau versi LTS terbaru
* **npm:** v9.x atau versi yang lebih baru
* **Backend API:** Laravel SIPERPUS berjalan di `http://127.0.0.1:8000`

---

### 💻 Langkah Instalasi & Menjalankan Aplikasi

#### 1. Clone Repositori

```bash
git clone https://github.com/aliyazahara/Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Frontend.git
cd Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Frontend
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Konfigurasi Environment

Buat file `.env` di *root folder* proyek jika ingin mengatur URL Backend API:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

> Jika proyek tidak menggunakan `VITE_API_BASE_URL`, sesuaikan konfigurasi dengan implementasi API pada source code.

#### 4. Jalankan Local Development Server

```bash
npm run dev
```

#### 5. Akses Aplikasi

Buka browser dan akses:

```text
http://localhost:5173
```

---

## 📂 Struktur Folder Proyek

```text
src/
├── assets/          # Static assets (gambar, logo, ilustrasi)
├── components/      # Komponen UI reusable
├── pages/           # Halaman aplikasi
├── App.jsx          # Root component dan layout handler
├── App.css          # Style global tambahan
└── main.jsx         # Entry point React Vite
```

---

## 🔗 Repository Terkait

### Backend

Repository backend Laravel REST API:

[Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Backend](https://github.com/aliyazahara/Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Backend)

### Frontend

Repository frontend React:

[Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Frontend](https://github.com/aliyazahara/Sistem-Peminjaman-Ruangan-Perpustakaan-SIPERPUS-Frontend)

