import api from "../api/api";

export const getAllLicenceCategories = () => api.get("/licence-categories/all");
export const createLicenceCategory = (data) => api.post("/licence-categories/save", data);
export const updateLicenceCategory = (id, data) => api.put(`/licence-categories/update/${id}`, data);
export const deleteLicenceCategory = (id) => api.delete(`/licence-categories/delete/${id}`);