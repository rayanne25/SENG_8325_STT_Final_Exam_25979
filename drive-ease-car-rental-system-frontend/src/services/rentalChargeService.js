import api from "../api/api";

export const saveRentalCharge = (rentalId, data) => api.post("/rental-charges/save", data, { params: { rentalId } });
export const getRentalChargesByCustomer = (licenceNumber) => api.get(`/rental-charges/customer/${licenceNumber}`);
export const deleteRentalCharge = (id) => api.delete(`/rental-charges/delete/${id}`);