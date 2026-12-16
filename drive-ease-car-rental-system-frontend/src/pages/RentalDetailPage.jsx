import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { updateRentalStatus, getRentalById } from '../services/rentalService';
import { saveRentalCharge } from '../services/rentalChargeService';
import { readError } from '../api/api';

const emptyChargeForm = {
    chargeName: "",
    remarks: "",
    amount: "",
};


function RentalDetailPage() {
    const { id } = useParams();
    const [rental, setRental] = useState(null);
    const [chargeForm, setChargeForm] = useState(emptyChargeForm);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    async function loadRental() {
        try {
            const response = await getRentalById(id);
            setRental(response.data);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadRental();
    }, [id]);

    function handleChargeChange(e) {
        const { name, value } = e.target;
        setChargeForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleAddCharge(e) {
        e.preventDefault();
        try {
            const playload = {
                chargeName: chargeForm.chargeName,
                remarks: chargeForm.remarks,
                amount: Number(chargeForm.amount),
            };
            const response = await saveRentalCharge(id, playload);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Rental charge saved successfully"
            );
            setChargeForm(emptyChargeForm);
            await loadRental();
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
      <h1>Rental Details</h1>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      {rental && (
        <div>
            <p>
                <strong>Pickup Date:</strong> {rental.pickupDate || "-"}
            </p>
            <p>
                <strong>Customer:</strong> {" "}
                {rental.customer
                    ? `${rental.customer.firstName || ""} ${
                        rental.customer.lastName || ""
                        }`.trim()
                    : "-"
                }
            </p>
            <p>
                <strong>Chauffeur:</strong> {" "}
                {rental.chauffeur
                    ? `$rental.chauffeur.firstName || ""} ${
                        rental.chauffeur.lastName || ""
                        }`.trim()
                    : "-"
                }
            </p>
            <p>
                <strong>Status:</strong> {rental.status || "-"}
            </p>

            {rental.customer?.licenceNumber && (
                <p>
                    <Link
                        to={`/customers/${rental.customer.licenceNumber}/rental-charges`}
                    >
                        See all the rental charges of this customer
                    </Link>
                </p>
            )}

    <hr />

    {rental.status === "RETURNED" ? (
        <form onSubmit={handleAddCharge}>
            <h2>Add Rental Charge</h2>
            <div>
                <label>
                    Charge Name:{" "}
                    <input
                        type="text"
                        name="chargeName"
                        value={chargeForm.chargeName}
                        onChange={handleChargeChange}
                        required
                    />
                </label>
            </div>
            <div>
                <label>
                    Remarks:{" "}
                    <input
                        type="text"
                        name="remarks"
                        value={chargeForm.remarks}
                        onChange={handleChargeChange}
                        required
                    />
                </label>
            </div>
            <div>
                <label>
                    Amount:{" "}
                    <input
                        type="number"
                        name="amount"
                        value={chargeForm.amount}
                        onChange={handleChargeChange}
                        required
                    />
                </label>
            </div>
            <button type="submit">Save Charge</button>
        </form> 
    ) : (
        <p>Rental charges are only for RETURNED rentals</p>
    )}
</div>
)}
</div>
);
}

export default RentalDetailPage;


