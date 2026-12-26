import { useEffect, useState } from "react";
import axios from "axios";
import "./Customers.css";

const API_URL = "http://localhost:8081/api/customers";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(API_URL);
      setCustomers(response.data);
    } catch {
      setError("Unable to load customers. Check your backend.");
    } finally {
      setLoading(false);
    }
  }

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setShowForm(true);
  }

  function openEditForm(customer) {
    setEditingId(customer.id);
    setForm({
      firstName: customer.firstName || "",
      lastName: customer.lastName || "",
      email: customer.email || "",
      phone: customer.phone || "",
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      };

      if (editingId !== null) {
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }

      closeForm();
      await fetchCustomers();
    } catch (err) {
      const status = err.response?.status;

      setError(
        status === 409
          ? "This email is already registered."
          : "Unable to save customer. Check the details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer) {
    const confirmed = window.confirm(
      `Delete ${customer.firstName} ${customer.lastName}?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await axios.delete(`${API_URL}/${customer.id}`);
      await fetchCustomers();
    } catch {
      setError(
        "Unable to delete customer. They may have linked reservations."
      );
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const query = search.trim().toLowerCase();

    const fullName =
      `${customer.firstName || ""} ${customer.lastName || ""}`;

    return [
      fullName,
      customer.email,
      customer.phone,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <section className="customers-page">
      <div className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage customer profiles and contact details.</p>
        </div>

        <button
          className="customer-primary"
          onClick={openAddForm}
        >
          Add Customer
        </button>
      </div>

      <div className="customer-stat">
        <span>Total Customers</span>
        <strong>{loading ? "..." : customers.length}</strong>
      </div>

      {error && (
        <div className="customer-error" role="alert">
          {error}
        </div>
      )}

      <div className="customer-panel">
        <div className="customer-toolbar">
          <h2>Customer Directory</h2>

          <input
            className="customer-search"
            type="search"
            placeholder="Search name, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p className="customer-empty">Loading customers...</p>
        ) : filteredCustomers.length === 0 ? (
          <p className="customer-empty">No customers found.</p>
        ) : (
          <div className="customer-table-wrap">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-name">
                        <span className="customer-avatar">
                          {customer.firstName?.[0]}
                          {customer.lastName?.[0]}
                        </span>

                        <strong>
                          {customer.firstName} {customer.lastName}
                        </strong>
                      </div>
                    </td>

                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>

                    <td>
                      <div className="customer-actions">
                        <button
                          className="customer-edit"
                          onClick={() => openEditForm(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="customer-delete"
                          onClick={() => deleteCustomer(customer)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="customer-overlay">
          <div
            className="customer-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-form-title"
          >
            <h2 id="customer-form-title">
              {editingId !== null ? "Edit Customer" : "Add Customer"}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>
                First Name
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Last Name
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Phone
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </label>

              {error && (
                <div className="customer-error" role="alert">
                  {error}
                </div>
              )}

              <div className="customer-form-actions">
                <button
                  type="button"
                  className="customer-cancel"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="customer-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Customer"
                    : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}