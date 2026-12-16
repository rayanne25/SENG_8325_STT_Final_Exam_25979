import React from 'react'
import { useState, useEffect } from 'react';
import { readError } from '../api/api';
import { getAllLicenceCategories, createLicenceCategory, updateLicenceCategory, deleteLicenceCategory } from '../services/licenceCategoryService';

const emptyForm = {
    name: '',
};

function LicenceCategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    async function loadCategories() {
        try {
            const response = await getAllLicenceCategories();
            setCategories(response.data);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCategories();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const response = editingId
                ? await updateLicenceCategory(editingId, form)
                : await createLicenceCategory(form);

            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : editingId
                    ? 'Licence category updated successfully.'
                    : 'Licence category created successfully.'
            );
            setForm(emptyForm);
            setEditingId(null);
            await loadCategories();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    function handleEdit(category) {
        setEditingId(category.id);
        setForm({
            name: category.name || '',
        });
        setMessage('');
    }

    function handleCancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this licence category?")) {
            return;
        }
        try {
            const response = await deleteLicenceCategory(id);
            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : 'Licence category deleted successfully.'
            );
            await loadCategories();
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        } 
    }


  return (
    <div>
      <h1>Licence Categories</h1>

      {message && (
        <p style={{ color: isError ? 'red' : 'green' }}>{message}</p>
      )}

      <form onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit Licence Category' : 'Add Licence Category'}</h2>
        <div>
            <label>
                Name: {" "}
                <input type="text" name="name" value={form.name} onChange={handleChange} required />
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

        <h2>Existing Licence Categories</h2>
        {loading ? (
            <p>Loading...</p> 
        ) : (
        <table border="1" cellPadding="6">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {categories.map((category) => (
                    <tr key={category.id}>
                        <td>{category.id}</td>
                        <td>{category.name}</td>
                        <td>
                            <button type="button" onClick={() => handleEdit(cat)}>
                                Edit
                            </button>
                            <button type="button" onClick={() => handleDelete(cat.id)}>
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

export default LicenceCategoriesPage;
