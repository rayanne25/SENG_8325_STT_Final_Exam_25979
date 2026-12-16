import api from "../api/api";

export const getAllVehicles = () => api.get("/vehicles/all");
export const getFreeVehicles = () => api.get("/vehicles/free");
export const createVehicle = (data) => api.post("/vehicles/save", data);
export const updateVehicle = (id, data) => api.put(`/vehicles/update/${id}`, data);
export const deleteVehicle = (id) => api.delete(`/vehicles/delete/${id}`);