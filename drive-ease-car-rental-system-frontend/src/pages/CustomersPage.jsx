import React from 'react'
import { useState, useEffect } from 'react';
import { readError } from '../api/api';
import { getAllCustomers, createCustomer, updateCustomer, deleteCustomer, searchCustomersByLastName } from '../services/customerService';
import { Link } from 'react-router';

const emptyForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    licenceNumber: '',
};

function CustomersPage() {
    const [customers, setCustomers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [searchLastName, setSearchLastName] = useState('');

    async function loadCustomers(lastName = '') {
        try {
            const trimed = lastName.trim();
            const response = trimed
                ? await searchCustomersByLastName(trimed)
                : await getAllCustomers();
            setCustomers(response.data);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        } 
    }

    useEffect(() => {
        loadCustomers();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSearchSubmit(e) {
        e.preventDefault();
        setMessage('');
        await loadCustomers(searchLastName);
    }

    async function handleResetSearch() {
        setSearchLastName('');
        setMessage('');
        await loadCustomers();
    }

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const response = editingId
                ? await updateCustomer(editingId, form)
                : await createCustomer(form);

            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : editingId
                    ? 'Customer updated successfully.'
                    : 'Customer saved successfully.'
            );
            setForm(emptyForm);
            setEditingId(null);
            await loadCustomers(searchLastName);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

    function handleEdit(customer) {
        setEditingId(customer.id);
        setForm({
            firstName: customer.firstName || '',
            lastName: customer.lastName || '',
            email: customer.email || '',
            phone: customer.phone || '',
            licenceNumber: customer.licenceNumber || '',
        });
        setMessage('');
    }

    function handleCancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this customer?")) {
            return;
        }
        try {
            const response = await deleteCustomer(id);
            setIsError(false);
            setMessage(
                typeof response.data === 'string'
                    ? response.data
                    : 'Customer deleted successfully.'
            );
            await loadCustomers(searchLastName);
        } catch (error) {
            setIsError(true);
            setMessage(readError(error));
        }
    }

  return (
    <div>
      <h1>Customers</h1>

      {message && (
        <p style={{ color: isError ? 'red' : 'green' }}>{message}</p>
      )}

      <form onSubmit={handleSearchSubmit}>
        <h2>Search by Last Name</h2>
        <input
            type="text"
            placeholder="Search lastName..."
            value={searchLastName}
            onChange={(e) => setSearchLastName(e.target.value)}
        />
        <button type="submit">Search</button>
        <button type="button" onClick={handleResetSearch}>
            Show All
        </button>
      </form>

      <hr />

      <form onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
        <div>
            <label>
                First Name: {" "}
                <input type="text" name="firstName" value={form.firstName} onChange={handleChange} required />
            </label>
        </div>
        <div>
            <label>
                Last Name: {" "}
                <input type="text" name="lastName" value={form.lastName} onChange={handleChange} required />
            </label>
        </div>
        <div>
            <label>
                Licence Number: {" "}
                <input type="text" name="licenceNumber" value={form.licenceNumber} onChange={handleChange} required />
            </label>
        </div>
        <div>
            <label>
                Phone: {" "}
                <input type="text" name="phone" value={form.phone} onChange={handleChange} required />
            </label>
        </div>
        <div>
            <label>
                Email: {" "}
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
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

        <h2>Existing Customers</h2>
        <table border="1" cellPadding="6">
            <thead>
                <tr>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Licence Number</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Actions</th>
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
                        <td>
                            <Link
                                to={`/customers/${customer.licenceNumber}/rental-charges`}
                            >
                                History
                            </Link>{" "}
                            <button type="button" onClick={() => handleEdit(customer)}>
                                Edit
                            </button>
                            <button type="button" onClick={() => handleDelete(customer.id)}>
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

export default CustomersPage;
