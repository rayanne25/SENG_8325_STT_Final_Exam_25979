import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router';
import { getAllCustomers } from '../services/customerService';
import { getAllChauffeurs } from '../services/chauffeurService';
import { readError } from '../api/api';
import { createRental } from '../services/rentalService';

function RentalFormPage() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [chauffeurs, setChauffeurs] = useState([]);

    const [form, setForm] = useState({
        customerId: "",
        chauffeurId: "",
        pickupDate: "",
        days: "",
        destination: "",
    });

    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        async function loadData() {
            try {
                const [customersRes, chauffeursRes] = await Promise.all([
                    getAllCustomers(),
                    getAllChauffeurs(),
                ]);
                const customerList = customersRes.data || [];
                const chauffeurList = chauffeursRes.data || [];

                setCustomers(customerList);
                setChauffeurs(chauffeurList);

                setForm((prev) => ({
                    ...prev,
                    customerId: prev.customerId || (customerList[0]?.id ?? ""),
                    chauffeurId: prev.chauffeurId || (chauffeurList[0]?.id ?? ""),
                }));
            } catch (error) {
                setIsError(true);
                setMessage(readError(error));
            }
        }
        loadData();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value})); 
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const payload = {
            pickupDate: form.pickupDate,
            days: Number(form.days),
            destination: form.destination,
            customer: { id: form.customerId },
            chauffeur: { id: form.chauffeurId },
        };

        try {
            await createRental(payload);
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
                    name="customerId"
                    value={form.customerId}
                    onChange={handleChange}
                    required
                >
                    {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                        </option>
                    ))}
                </select>
            </label>
        </div>

        <div>
            <label>
                Chauffeur:{" "}
                <select
                    name="chauffeurId"
                    value={form.chauffeurId}
                    onChange={handleChange}
                    required
                >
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
                Pickup Date:{" "}
                <input
                    type="date"
                    name="pickupDate"
                    value={form.pickupDate}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>

        <div>
            <label>
                Days:{" "}
                <input
                    type="number"
                    name="days"
                    min="1"
                    value={form.days}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>

        <div>
            <label>
                Destination:{" "}
                <input
                    type="text"
                    name="destination"
                    value={form.destination}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>

        <button type='submit'>Save Rental</button>
      </form>
    </div>
  );
}

export default RentalFormPage;
