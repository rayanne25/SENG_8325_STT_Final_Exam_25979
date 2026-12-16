import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { addLicenceCategoryToChauffeur, changeChauffeurVehicle, getChauffeurById } from '../services/chauffeurService';
import { getAllLicenceCategories } from '../services/licenceCategoryService';
import { getAllVehicles } from '../services/vehicleService';
import { getFreeVehicles } from '../services/vehicleService';
import { getCustomersOfChauffeur } from '../services/customerService';
import { readError } from '../api/api';

function ChauffeurDetailPage() {
    const { id } = useParams();
    const [chauffeur, setChauffeur] = useState(null);
    const [categories, setCategories] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [selectedFleetNumber, setSelectedFleetNumber] = useState("");
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    async function loadDetails() {
        try {
            const [chauffeurRes, categoriesRes, vehiclesRes, customersRes] =
                await Promise.all([
                    getChauffeurById(id),
                    getAllLicenceCategories(),
                    getFreeVehicles(),
                    getCustomersOfChauffeur(id),
                ]);

            setChauffeur(chauffeurRes.data);
            setCategories(categoriesRes.data || []);
            setVehicles(vehiclesRes.data || []);
            setCustomers(customersRes.data || []);

            if (chauffeurRes.data?.vehicle?.fleetNumber != null) {
                setSelectedFleetNumber(String(chauffeurRes.data.vehicle.fleetNumber));
            }
            if (categoriesRes.data?.length > 0 && !selectedCategoryId) {
                setSelectedCategoryId(categoriesRes.data[0].id);
            }
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadDetails();
    }, [id]);

    async function handleAddCategory(e) {
        e.preventDefault();
        if (!selectedCategoryId) return;
        try {
            const response = await addLicenceCategoryToChauffeur(id, selectedCategoryId);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Licence category added to chauffeur"
            );
            await loadDetails();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    async function handleChangeVehicle(e) {
        e.preventDefault();
        if (selectedFleetNumber === "") return;
        try {
            const response = await changeChauffeurVehicle(id, Number(selectedFleetNumber));
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Chauffeur vehicle updated successfully"
            );
            await loadDetails()
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

  return (
    <div>
      <p>
        <Link to="/chauffeurs">Back to Chauffeurs</Link>
      </p>
      <h1>Chauffeur Details</h1>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      {chauffeur && (
        <div>
            <p>
                <strong>Name:</strong> {chauffeur.firstName} {chauffeur.lastName}
            </p>
            <p>
                <strong>Phone:</strong> {chauffeur.phone}
            </p>
            <p>
                <strong>Current Vehicle:</strong>{" "}
                {chauffeur.vehicle
                    ? `${chauffeur.vehicle.fleetNumber} - ${chauffeur.vehicle.name}`
                    : "None"}
            </p>
            <p>
                <strong>Licence Categories</strong>{" "}
                {Array.isArray(chauffeur.licenceCategories) &&
                chauffeur.licenceCategories.length > 0
                    ? chauffeur.licenceCategories.map((c) => c.name).join(", ")
                    : "None"}
            </p>
        </div>
      )}

      <hr />

      <form onSubmit={handleAddCategory}>
        <h2>Add Licence Category</h2>
        <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}>
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.name}
                    </option>
                ))}
        </select>{" "}
        <button type='submit'>Add Category</button>
      </form>

      <hr />

      <form onSubmit={handleChangeVehicle}>
        <h2>Change Vehicle</h2>
        <select
            value={selectedFleetNumber}
            onChange={(e) => setSelectedFleetNumber(e.target.value)}
        >
            <option value="">-- Select a vehicle --</option>
            {vehicles.map((v) => (
                <option key={v.id} value={v.fleetNumber}>
                    {v.fleetNumber} - {v.name}
                </option>
            ))}
        </select>{" "}
        <button type='submit'>Update Vehicle</button>
      </form>

      <hr />

      <h2>Customers of this Chauffeur</h2>
      <table border="1" cellPadding="6">
        <thead>
            <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Licence Number</th>
                <th>Phone</th>
                <th>Email</th>
            </tr>
        </thead>
        <tbody>
            {customers.map((customer) => (
                <tr key={customer.id}>
                    <td>{customer.firstName}</td>
                    <td>{customer.lastName}</td>
                    <td>{customer.licenceNumber}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.email}</td>
                </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default ChauffeurDetailPage;
