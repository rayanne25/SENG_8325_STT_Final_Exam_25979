import React, { useEffect, useState } from 'react'
import { readError } from '../api/api';
import { Link } from 'react-router';
import { deleteRental, getAllRentals, getRentalsByStatus, updateRentalStatus } from '../services/rentalService';

const STATUS_COLORS = {
    RESERVED: "orange",
    PICKED_UP: "blue",
    RETURNED: "green",
    CANCELLED: "red",
};

function RentalsPage() {
    const [rentals, setRentals] = useState([]);
    const [status, setStatus] = useState("All");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    async function loadRentals(currentStatus = status) {
        try {
            const response =
                currentStatus === "All"
                    ? await getAllRentals()
                    : await getRentalsByStatus(currentStatus);
            setRentals(response.data || []);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadRentals(status);
    }, [status]);

    async function handleStatusChange(rentalId, nextStatus) {
        try {
            const response = await updateRentalStatus(rentalId, nextStatus);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Rental status updated successfully"
            );
            await loadRentals(status);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    async function handleDelete(rentalId) {
        if (!window.confirm("Are you sure you want to delete this rental ?")) {
            return;
        }
        try {
            const response = await deleteRental(rentalId);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Rental delete successfully"
            );
            await loadRentals(status);
        } catch (error) {
            setIsError(true)
            setMessage(readError(error));
        }
    }

    function renderStatusButtons(rental) {
        if (rental.status === "RESERVED") {
            return (
                <>
                    <button
                        type="button"
                        onClick={() => handleStatusChange(rental.id, "PICKED_UP")}
                    >
                        PICKED_UP
                    </button>{" "}
                    <button
                        type="button"
                        onClick={() => handleStatusChange(rental.id, "CANCELLED")}
                    >
                        CANCELLED
                    </button>
                </>
            );
        }

        if (rental.status === "PICKED_UP") {
            return (
                <>
                    <button
                        type="button"
                        onClick={() => handleStatusChange(rental.id, "RETURNED")}
                    >
                        RETURNED
                    </button>{" "}
                    <button
                        type="button"
                        onClick={() => handleStatusChange(rental.id, "CANCELLED")}
                    >
                        CANCELLED
                    </button>
                </>
            );
        }
        return null;
    }

  return (
    <div>
      <h1>Rentals</h1>
      <p>
        <Link to="/rentals/new">Create New Rental</Link>
      </p>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      <div>
        <label>
            Filter by status:{" "}
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="All">All</option>
                <option value="RESERVED">RESERVED</option>
                <option value="PICKED_UP">PICKED_UP</option>
                <option value="RETURNED">RETURNED</option>
                <option value="CANCELLED">CANCELLED</option>
            </select>
        </label>
      </div>

      <br />
      
        <table border="1" cellPadding="6">
            <thead>
                <tr>
                    <th>Customer</th>
                    <th>Days</th>
                    <th>Destination</th>
                    <th>Pickup Date</th>
                    <th>Vehicle</th>
                    <th>Chauffeur</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {rentals.map((rental) => {
                    const statusColor = STATUS_COLORS[rental.status] || "inherit";

                    return (
                        <tr key={rental.id}>
                            <td>
                                <Link to={`/rentals/${rental.id}`}>{rental.pickupDate}</Link>
                            </td>
                            <td>{rental.customer ? rental.customer.firstName : "-"}</td>
                            <td>{rental.chauffeur ? rental.chauffeur.firstName : "-"}</td>
                            <td>{rental.days}</td>
                            <td>{rental.destination}</td>
                            <td style={{ color: statusColor, fontWeight: "bold" }}>
                                {rental.status}
                            </td>
                            <td>
                                {renderStatusButtons(rental)}{" "}
                                <button
                                    type="button"
                                    onClick={() => handleDelete(rental.id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
  );
}

export default RentalsPage;

