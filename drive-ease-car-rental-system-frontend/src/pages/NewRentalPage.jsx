import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getAllCustomers } from '../services/customerService';
import { getFreeVehicles } from '../services/vehicleService';
import { getAllChauffeurs } from '../services/chauffeurService';
import { readError } from '../api/api';
import { createRental } from '../services/rentalService';

function NewRentalPage() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [chauffeurs, setChauffeurs] = useState([]);

    const [customerId, setCustomerId] = useState("");
    const [vehicleId, setVehicleId] = useState("");
    const [chauffeurId, setChauffeurId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        async function loadOptions() {
            try {
                const [customersRes, vehiclesRes, chauffeursRes] = await Promise.all([
                    getAllCustomers(),
                    getFreeVehicles(),
                    getAllChauffeurs(),
                ]);

                const customerList = customersRes.data || [];
                const vehicleList = vehiclesRes.data || [];
                const chauffeurList = chauffeursRes.data || [];

                setCustomers(customerList);
                setVehicles(vehicleList);
                setChauffeurs(chauffeurList);

                if (customerList.length > 0) setCustomerId(customerList[0].id);
                if (vehicleList.length > 0) setVehicleId(vehicleList[0].id);
            } catch (error) {
                setIsError(true);
                setMessage(readError(error));
            }
        }

        loadOptions();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        const payload = {
            customerId,
            vehicleId,
            chauffeurId: chauffeurId || null,
            startDate,
            endDate,
        };

        try {
            const response = await createRental(payload);
            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : "Rental created successfully"
            );
            navigate("/rentals");
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

  return (
    <div>
      <p>
        <Link to="/rentals">Back to Rentals</Link>
      </p>
      <h1>New Rental</h1>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
            <label>
                Customer:{" "}
                <select 
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    required
                    >
                        {customers.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.firstName} {c.lastName} ({c.licenceNumber})
                            </option>
                        ))}
                </select>
            </label>
        </div>

        <div>
            <label>
                Free Vehicle:{" "}
                <select 
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    required
                    >
                        {vehicles.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.fleetNumber} - {v.name}
                            </option>
                        ))}
                </select>
            </label>
        </div>

        <div>
            <label>
                Chauffeur (optional):{" "}
                <select
                    value={chauffeurId}
                    onChange={(e) => setChauffeurId(e.target.value)}
                    >
                        <option value="">No chauffeurs</option>
                        {chauffeurs.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                                {ch.firstName} {ch.lastName}
                            </option>
                        ))}
                </select>
            </label>
        </div>

        <div>
            <label>
                Start Date:{" "}
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                />
            </label>
        </div>

        <div>
            <label>
                End Date:{" "}
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                />
            </label>
        </div>

        <button type='submit'>Create Rental</button>
      </form>
    </div>
  );
}

export default NewRentalPage;