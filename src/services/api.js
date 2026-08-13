import axios from "axios";

const api = axios.create({
  baseURL: "http://trolly-lib.ums.ac.id:8001/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Interceptor untuk error handling yang seragam di seluruh aplikasi
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = "Terjadi kesalahan. Silakan coba lagi.";

    if (error.response) {
      const status = error.response.status;
      const serverMessage = error.response.data?.message;

      if (status === 422) {
        // Laravel validation error
        const errors = error.response.data?.errors;
        if (errors) {
          message = Object.values(errors).flat().join(", ");
        } else {
          message = serverMessage || "Data yang dikirim tidak valid.";
        }
      } else if (status === 401) {
        message = "Sesi Anda telah berakhir. Silakan login kembali.";
      } else if (status === 403) {
        message = "Anda tidak memiliki akses untuk melakukan aksi ini.";
      } else if (status === 404) {
        message = "Data tidak ditemukan.";
      } else if (status >= 500) {
        message = "Server sedang bermasalah. Coba beberapa saat lagi.";
      } else {
        message = serverMessage || message;
      }
    } else if (error.request) {
      message = "Tidak dapat terhubung ke server. Periksa koneksi Anda.";
    }

    return Promise.reject({ ...error, friendlyMessage: message });
  }
);

// ===================== ROOMS =====================
export const getRooms = () => api.get("/rooms");
export const getRoom = (id) => api.get(`/rooms/${id}`);
export const createRoom = (data) => api.post("/rooms", data);
export const updateRoom = (id, data) => api.put(`/rooms/${id}`, data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`);

// ===================== RESERVATIONS (USER) =====================
export const getReservations = (params) => api.get("/reservations", { params });

// Diperbarui agar bisa menerima FormData dengan header multipart/form-data
export const createReservation = (data) => {
  const isFormData = data instanceof FormData;
  return api.post("/reservations", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
  });
};

export const cancelReservation = (id) => api.delete(`/reservations/${id}`);

// ===================== RESERVATIONS (ADMIN) =====================
export const getAdminReservations = (params) =>
  api.get("/admin/reservations", { params });
export const updateReservationStatus = (id, data) =>
  api.patch(`/admin/reservations/${id}/status`, data);

// ===================== FACILITIES =====================
export const getFacilities = () => api.get("/facilities");
export const createFacility = (data) => api.post("/facilities", data);
export const deleteFacility = (id) => api.delete(`/facilities/${id}`);

export default api;