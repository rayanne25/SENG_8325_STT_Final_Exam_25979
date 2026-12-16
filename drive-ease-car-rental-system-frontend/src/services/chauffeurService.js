import api from "../api/api";

export const getAllChauffeurs = () => api.get("/chauffeurs/all");
export const getChauffeurById = (id) => api.get(`/chauffeurs/${id}`);
export const createChauffeur = (data) => api.post("/chauffeurs/save", data);
export const updateChauffeur = (id, data) => api.put(`/chauffeurs/update/${id}`, data);
export const deleteChauffeur = (id) => api.delete(`/chauffeurs/delete/${id}`);
export const addLicenceCategoryToChauffeur = (chauffeurId, licenceCategoryId) => api.put(`/chauffeurs/${chauffeurId}/licence-category/${licenceCategoryId}`);
export const changeChauffeurVehicle = (chauffeurId, fleetNumber) => api.patch(`/chauffeurs/${chauffeurId}/vehicle`, null, { params: { fleetNumber } });