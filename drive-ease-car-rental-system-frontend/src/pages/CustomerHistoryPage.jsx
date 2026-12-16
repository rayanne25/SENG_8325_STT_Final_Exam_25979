import React, { useEffect } from 'react'
import { useParams } from 'react-router'
import { deleteRentalCharge, getRentalChargesByCustomer } from '../services/rentalChargeService';
import { readError } from '../api/api';

function CustomerHistoryPage() {
    const { licenceNumber } = useParams();
    const [charges, setCharges] = useState([]);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    async function loadCharges() {
        try {
            const response = await getRentalChargesByCustomer(licenceNumber);
            setCharges(response.data || []);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadCharges();
    }, [licenceNumber]);

    async function handleDelete(chargeId) {
        if (!window.confirm("Are you sure you want to delete this rental charge?")) {
            return;
        }
        try {
            const response = await deleteRentalCharge(chargeId);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Rental charge deleted successfully"
            );
            await loadCharges();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

  return (
    <div>
      <p>
        <Link to="/customers">Back to Customers</Link>
      </p>
      <h1>Rental Charge History ({licenceNumber})</h1>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      {charges.length === 0 ? (
        <p>No rental charge yet</p> 
        ) : (
            <table border="1" cellPadding="6">
                <thead>
                    <tr>
                        <th>Charged Date</th>
                        <th>Charge Name</th>
                        <th>Remarks</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {charges.map((charge) => (
                        <tr key={charge.id}>
                            <td>{charge.chargedDate || "-"}</td>
                            <td>{charge.chargeName || "-"}</td>
                            <td>{charge.remarks || "-"}</td>
                            <td>{charge.amount ?? "-"}</td>
                            <td>
                                <button type='button' onClick={() => handleDelete(charge.id)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
  );
}

export default CustomerHistoryPage;
