import api from "../api/api";

export const getAllRentals = () => api.get("/rentals/all");
export const getRentalsByStatus = (status) => api.get("/rentals/by-status", { params: { status } });
export const getRentalById = (id) => api.get(`/rentals/${id}`);
export const createRental = (data) => api.post("/rentals/save", data);
export const updateRentalStatus = (id, status) => api.patch(`/rentals/${id}/status`, null, { params: { status } });
export const deleteRental = (id) => api.delete(`/rentals/delete/${id}`);