import { readError } from '../api/api';
import { Link } from "react-router";
import React, { useEffect, useState } from 'react';
import { createChauffeur, deleteChauffeur, getAllChauffeurs, updateChauffeur, } from "../services/chauffeurService";

const emptyForm = {
    firstName: "",
    lastName: "",
    phone: "",
}

function ChauffeursPage() {
    const [chauffeurs, setChauffeurs] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    async function loadChauffeurs() {
        try {
            const response = await getAllChauffeurs();
            setChauffeurs(response.data);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    useEffect(() => {
        loadChauffeurs();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const response = editingId
                ? await updateChauffeur(editingId, form)
                : await createChauffeur(form);

            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : editingId
                    ? "Chauffeur updated successfully"
                    : "Chauffeur saved successfully"
            );
            setForm(emptyForm);
            setEditingId(null);
            await loadChauffeurs();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    function handleEdit(chauffeur) {
        setEditingId(chauffeur.id);
        setForm({
            firstName: chauffeur.firstName || "",
            lastName: chauffeur.lastName || "",
            phone: chauffeur.phone || "",
        });
        setMessage("");
    }

    function handleCancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function handleDelete(id) {
        try {
            const response = await deleteChauffeur(id);
            setIsError(false);
            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Chauffeur deleted successfully"
            );
            await loadChauffeurs();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

  return (
    <div>
      <h1>Chauffeurs</h1>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>{message}</p>
      )}

      <form onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Chauffeur" : "Add Chauffeur"}</h2>
        <div>
            <label>
                First Name:{" "}
                <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>
        <div>
            <label>
                Last Name:{" "}
                <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>
        <div>
            <label>
                Phone:{" "}
                <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                />
            </label>
        </div>
        <button type='submit'>{editingId ? "Update" : "Save"}</button>
        {editingId && (
            <button type='button' onClick={handleCancelEdit}>
                Cancel
            </button>
        )}
      </form>

      <hr />

      <h2>Existing Chauffeurs</h2>
      <table border="1" cellPadding="6">
        <thead>
            <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Phone</th>
                <th>Vehicle</th>
                <th>Licence Categories</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            {chauffeurs.map((chauffeur) => {
                const categoriesLabel =
                    Array.isArray(chauffeur.licenceCategories) &&
                    chauffeur.licenceCategories.length > 0
                        ? chauffeur.licenceCategories.map((c) => c.name).join(", ")
                        : "None";

                const vehicleLabel = chauffeur.vehicleLabel
                    ? `${chauffeur.vehicle.fleetNumber} - ${chauffeur.vehicle.name}`
                    : "None";

                return (
                    <tr key={chauffeur.id}>
                        <td>{chauffeur.firstName}</td>
                        <td>{chauffeur.lastName}</td>
                        <td>{chauffeur.phone}</td>
                        <td>{vehicleLabel}</td>
                        <td>{categoriesLabel}</td>
                        <td>
                            <Link to={`/chauffeurs/${chauffeur.id}`}>Details</Link>{" "}
                            <button type="button" onClick={() => handleEdit(chauffeur)}>
                                Edit
                            </button>{" "}
                            <button type="button" onClick={() => handleDelete(chauffeur.id)}>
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

export default ChauffeursPage;
