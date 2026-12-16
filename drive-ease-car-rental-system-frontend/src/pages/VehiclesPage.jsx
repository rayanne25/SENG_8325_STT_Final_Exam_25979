import React, { useEffect, useState } from 'react';
import { readError } from '../api/api';
import {
    createVehicle,
    deleteVehicle,
    getAllVehicles,
    getFreeVehicles,
    updateVehicle,
} from '../services/vehicleService';

const emptyForm = {
    fleetNumber: '',
    name: '',
};

function VehiclesPage() {
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [onlyFree, setOnlyFree] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    async function loadVehicles(showFreeOnly = onlyFree) {
        try {
            const response = showFreeOnly
                ? await getFreeVehicles()
                : await getAllVehicles();
            setVehicles(response.data);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadVehicles(onlyFree);
    }, [onlyFree]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const payload = {
            fleetNumber: Number(form.fleetNumber),
            name: form.name,
        };

        try {
            const response = editingId
                ? await updateVehicle(editingId, payload)
                : await createVehicle(payload);

            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : editingId
                    ? 'Vehicle updated successfully.'
                    : 'Vehicle saved successfully.'
            );
            setForm(emptyForm);
            setEditingId(null);
            await loadVehicles(onlyFree);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    function handleEdit(vehicle) {
        setEditingId(vehicle.id);
        setForm({
            fleetNumber: vehicle.fleetNumber || '',
            name: vehicle.name || '',
        });
        setMessage('');
    }

    function handleCancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this vehicle?")) {
            return;
        }
        try {
            const response = await deleteVehicle(id);
            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : 'Vehicle deleted successfully.'
            );
            await loadVehicles(onlyFree);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    return (
        <div>
            <h1>Vehicles</h1>

            {message && (
                <p style={{ color: isError ? 'red' : 'green' }}>{message}</p>
            )}

            <div>
                <button type="button" onClick={() => setOnlyFree(false)}>
                    All Vehicles
                </button>
                <button type="button" onClick={() => setOnlyFree(true)}>
                    Free Vehicles
                </button>
            </div>

            <hr />

            <form onSubmit={handleSubmit}>
                <h2>{editingId ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
                <div>
                    <label>
                        Fleet Number:{' '}
                        <input
                            type="text"
                            name="fleetNumber"
                            value={form.fleetNumber}
                            onChange={handleChange}
                            required
                        />
                    </label>
                </div>
                <div>
                    <label>
                        Name:{' '}
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </label>
                </div>
                <button type="submit">{editingId ? 'Update' : 'Save'}</button>
                {editingId && (
                    <button type="button" onClick={handleCancelEdit}>
                        Cancel
                    </button>
                )}
            </form>

            <hr />

            <h2>{onlyFree ? 'Free Vehicles' : 'Existing Vehicles'}</h2>
            <table border="1" cellPadding="6">
                <thead>
                    <tr>
                        <th>Fleet Number</th>
                        <th>Name</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {vehicles.map((vehicle) => (
                            <tr key={vehicle.id}>
                                <td>{vehicle.fleetNumber}</td>
                                <td>{vehicle.name}</td>
                                <td>
                                    <button type="button" onClick={() => handleEdit(vehicle)}>
                                        Edit
                                    </button>{" "}
                                    <button type="button" onClick={() => handleDelete(vehicle)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default VehiclesPage;
