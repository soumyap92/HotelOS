import { useEffect, useState } from "react";
import axios from "axios";

import {
  CalendarDays,
  CheckCircle,
  Users,
  Clock,
  Search,
  RefreshCw,
  Plus,
  BedDouble,
  Pencil,
  LogIn,
  LogOut,
  X,
} from "lucide-react";

const API = "http://localhost:8081/api";

const initialForm = {
  customerId: "",
  roomId: "",
  checkInDate: "",
  checkOutDate: "",
};

const actionStyles = {
  edit: {
    background: "#ede9fe",
    color: "#6d28d9",
    borderColor: "#ddd6fe",
  },
  checkin: {
    background: "#dcfce7",
    color: "#15803d",
    borderColor: "#bbf7d0",
  },
  checkout: {
    background: "#dbeafe",
    color: "#2563eb",
    borderColor: "#bfdbfe",
  },
  cancel: {
    background: "#fee2e2",
    color: "#dc2626",
    borderColor: "#fecaca",
  },
};

const statusStyles = {
  CONFIRMED: {
    background: "#dcfce7",
    color: "#15803d",
  },
  CHECKED_IN: {
    background: "#dbeafe",
    color: "#2563eb",
  },
  CHECKED_OUT: {
    background: "#fef3c7",
    color: "#b45309",
  },
  CANCELLED: {
    background: "#fee2e2",
    color: "#dc2626",
  },
};

function ActionButton({
  type = "button",
  variant,
  icon: Icon,
  children,
  onClick,
  disabled = false,
}) {
  return (
    <button
      type={type}
      className="hos-action-button"
      style={actionStyles[variant]}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

function StatusBadge({ status }) {
  const style = statusStyles[status] || {
    background: "#e5e7eb",
    color: "#475569",
  };

  return (
    <span className="hos-status-badge" style={style}>
      {status?.replaceAll("_", " ")}
    </span>
  );
}

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.response?.data?.detail ||
    "Something went wrong. Please try again.";

  const fetchReservations = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(`${API}/reservations`);

      setReservations(
        [...response.data].sort((a, b) => b.id - a.id)
      );
    } catch (err) {
      setError("Unable to load reservations. Check the backend.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    try {
      const [customerResponse, roomResponse] = await Promise.all([
        axios.get(`${API}/customers`),
        axios.get(`${API}/rooms`),
      ]);

      setCustomers(customerResponse.data);
      setRooms(roomResponse.data);
    } catch (err) {
      setError("Unable to load customers or rooms.");
    }
  };

  useEffect(() => {
    fetchReservations();
    fetchFormData();
  }, []);

  const openCreateModal = async () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    await fetchFormData();
    setShowModal(true);
  };

  const openEditModal = async (reservation) => {
    setEditingId(reservation.id);

    setForm({
      customerId: String(reservation.customerId),
      roomId: String(reservation.roomId),
      checkInDate: reservation.checkInDate,
      checkOutDate: reservation.checkOutDate,
    });

    setError("");
    setSuccess("");
    await fetchFormData();
    setShowModal(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.checkOutDate <= form.checkInDate) {
      setError("Check-out date must be after check-in date.");
      return;
    }

    const payload = {
      customerId: Number(form.customerId),
      roomId: Number(form.roomId),
      checkInDate: form.checkInDate,
      checkOutDate: form.checkOutDate,
    };

    setSubmitting(true);

    try {
      if (editingId !== null) {
        await axios.put(
          `${API}/reservations/${editingId}`,
          payload
        );
      } else {
        await axios.post(`${API}/reservations`, payload);
      }

      setSuccess(
        editingId !== null
          ? "Reservation updated successfully."
          : "Reservation created successfully."
      );

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchReservations();
      await fetchFormData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (id, action) => {
    const actionNames = {
      "check-in": "check in",
      "check-out": "check out",
      cancel: "cancel",
    };

    const confirmed = window.confirm(
      `Are you sure you want to ${actionNames[action]} reservation #${id}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await axios.patch(
        `${API}/reservations/${id}/${action}`
      );

      setSuccess("Reservation updated successfully.");

      await fetchReservations();
      await fetchFormData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const refresh = async () => {
    setSuccess("");
    await fetchReservations();
    await fetchFormData();
  };

  const filteredReservations = reservations.filter(
    (reservation) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        String(reservation.id).includes(searchText) ||
        reservation.customerName
          ?.toLowerCase()
          .includes(searchText) ||
        String(reservation.roomNumber).includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        reservation.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  const summary = [
    {
      label: "Total Reservations",
      value: reservations.length,
      icon: CalendarDays,
      bg: "#ede9fe",
      color: "#6d28d9",
    },
    {
      label: "Confirmed",
      value: reservations.filter(
        (r) => r.status === "CONFIRMED"
      ).length,
      icon: CheckCircle,
      bg: "#dcfce7",
      color: "#059669",
    },
    {
      label: "Checked In",
      value: reservations.filter(
        (r) => r.status === "CHECKED_IN"
      ).length,
      icon: Users,
      bg: "#dbeafe",
      color: "#2563eb",
    },
    {
      label: "Checked Out",
      value: reservations.filter(
        (r) => r.status === "CHECKED_OUT"
      ).length,
      icon: Clock,
      bg: "#ffedd5",
      color: "#d97706",
    },
  ];

  return (
    <div className="hos-reservations">
      <style>{reservationCSS}</style>

      {/* Page Header */}
      <div className="hos-page-header">
        <div>
          <h1>Reservations</h1>
          <p>Manage guest bookings and room reservations.</p>
        </div>

        <button
          type="button"
          className="hos-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          New Reservation
        </button>
      </div>

      {/* Messages */}
      {error && !showModal && (
        <div className="hos-error">{error}</div>
      )}

      {success && (
        <div className="hos-success">{success}</div>
      )}

      {/* Summary Cards */}
      <div className="hos-summary-grid">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div className="hos-summary-card" key={item.label}>
              <div
                className="hos-summary-icon"
                style={{
                  background: item.bg,
                  color: item.color,
                }}
              >
                <Icon size={27} />
              </div>

              <div>
                <div className="hos-summary-label">
                  {item.label}
                </div>
                <div className="hos-summary-value">
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reservation Table */}
      <div className="hos-table-card">
        <div className="hos-table-header">
          <div>
            <h2>All Reservations</h2>
            <p>View and search all guest bookings.</p>
          </div>

          <button
            type="button"
            className="hos-refresh-button"
            onClick={refresh}
            disabled={loading || submitting}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="hos-filter-bar">
          <div className="hos-search">
            <Search size={19} color="#9293a6" />

            <input
              type="text"
              placeholder="Search guest, room or booking ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="hos-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="CHECKED_OUT">Checked Out</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="hos-empty">
            Loading reservations...
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="hos-empty">
            No reservations found.
          </div>
        ) : (
          <div className="hos-table-scroll">
            <table className="hos-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredReservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="hos-booking-id">
                      #{reservation.id}
                    </td>

                    <td>
                      <div className="hos-guest">
                        <div className="hos-avatar">
                          {reservation.customerName
                            ?.charAt(0)
                            .toUpperCase() || "G"}
                        </div>

                        <span>
                          {reservation.customerName}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="hos-room">
                        <BedDouble size={17} />
                        {reservation.roomNumber}
                      </div>
                    </td>

                    <td>{reservation.checkInDate}</td>
                    <td>{reservation.checkOutDate}</td>

                    <td>
                      <StatusBadge status={reservation.status} />
                    </td>
{/* Reservation Action Buttons */}
<td>
  <div className="hos-reservation-actions">
    {reservation.status === "CONFIRMED" && (
      <>
        <ActionButton
          variant="edit"
          disabled={submitting}
          onClick={() => openEditModal(reservation)}
        >
          Edit
        </ActionButton>

        <ActionButton
          variant="checkin"
          disabled={submitting}
          onClick={() =>
            handleAction(reservation.id, "check-in")
          }
        >
          Check-in
        </ActionButton>

        <ActionButton
          variant="cancel"
          disabled={submitting}
          onClick={() =>
            handleAction(reservation.id, "cancel")
          }
        >
          Cancel
        </ActionButton>
      </>
    )}

    {reservation.status === "CHECKED_IN" && (
      <ActionButton
        variant="checkout"
        disabled={submitting}
        onClick={() =>
          handleAction(reservation.id, "check-out")
        }
      >
        Check-out
      </ActionButton>
    )}

    {["CHECKED_OUT", "CANCELLED"].includes(
      reservation.status
    ) && (
      <span className="hos-no-action">—</span>
    )}
  </div>
</td>
</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="hos-modal-overlay">
          <div
            className="hos-modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              editingId !== null
                ? "Edit reservation"
                : "New reservation"
            }
          >
            <div className="hos-modal-header">
              <h2>
                {editingId !== null
                  ? "Edit Reservation"
                  : "New Reservation"}
              </h2>

              <button
                type="button"
                className="hos-close-button"
                onClick={closeModal}
                disabled={submitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="hos-form">
              {error && (
                <div className="hos-error">{error}</div>
              )}

              <label>
                Guest
                <select
                  name="customerId"
                  value={form.customerId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select guest</option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.firstName} {customer.lastName}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Room
                <select
                  name="roomId"
                  value={form.roomId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select room</option>

                  {rooms
                    .filter(
                      (room) =>
                        room.status === "AVAILABLE" ||
                        String(room.id) === form.roomId
                    )
                    .map((room) => (
                      <option key={room.id} value={room.id}>
                        Room {room.roomNumber} - {room.roomType}
                        {" - ₹"}
                        {room.price}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Check-in Date
                <input
                  type="date"
                  name="checkInDate"
                  value={form.checkInDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Check-out Date
                <input
                  type="date"
                  name="checkOutDate"
                  value={form.checkOutDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="hos-modal-actions">
                <button
                  type="button"
                  className="hos-refresh-button"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Close
                </button>

                <button
                  type="submit"
                  className="hos-primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Reservation"
                    : "Create Reservation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const reservationCSS = `
  .hos-reservations {
    color: #25233e;
    width: 100%;
    font-family: inherit;
  }

  .hos-reservations * {
    box-sizing: border-box;
  }

  .hos-reservations button {
    font-family: inherit;
    cursor: pointer;
  }

  .hos-page-header,
  .hos-table-header,
  .hos-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .hos-page-header {
    margin-bottom: 26px;
    flex-wrap: wrap;
  }

  .hos-page-header h1 {
    font-size: 30px;
    font-weight: 700;
    margin: 0 0 6px;
    color: #25233e;
  }

  .hos-page-header p,
  .hos-table-header p {
    color: #77798d;
    margin: 0;
    font-size: 15px;
  }

  .hos-primary-button,
  .hos-refresh-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 18px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
  }

  .hos-primary-button {
    background: #6c4bd3;
    color: white;
    border: 1px solid #6c4bd3;
  }

  .hos-primary-button:hover {
    background: #593bb8;
  }

  .hos-refresh-button {
    background: #ffffff;
    color: #50466f;
    border: 1px solid #e1dfea;
  }

  .hos-refresh-button:hover {
    background: #f5f3ff;
  }

  .hos-summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    margin-bottom: 30px;
  }

  .hos-summary-card {
    background: #ffffff;
    border: 1px solid #e5e5ee;
    border-radius: 16px;
    padding: 22px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: 0 3px 10px rgba(35, 30, 65, 0.03);
  }

  .hos-summary-icon {
    width: 54px;
    height: 54px;
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .hos-summary-label {
    font-size: 14px;
    color: #77798d;
    margin-bottom: 5px;
  }

  .hos-summary-value {
    font-size: 26px;
    font-weight: 700;
    color: #25233e;
  }

  .hos-table-card {
    background: #ffffff;
    border: 1px solid #e5e5ee;
    border-radius: 18px;
    padding: 26px;
    box-shadow: 0 4px 12px rgba(35, 30, 65, 0.03);
  }

  .hos-table-header {
    margin-bottom: 22px;
    flex-wrap: wrap;
  }

  .hos-table-header h2,
  .hos-modal-header h2 {
    font-size: 21px;
    font-weight: 700;
    color: #25233e;
    margin: 0 0 5px;
  }

  .hos-filter-bar {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .hos-search {
    flex: 1;
    min-width: 200px;
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid #dedee8;
    border-radius: 10px;
    padding: 0 14px;
    background: white;
  }

  .hos-search input {
    border: none;
    outline: none;
    width: 100%;
    padding: 14px 0;
    font-size: 14px;
    font-family: inherit;
    color: #25233e;
    background: transparent;
  }

  .hos-filter-select {
    padding: 13px 15px;
    border: 1px solid #dedee8;
    border-radius: 10px;
    background: white;
    color: #39364e;
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
  }

  .hos-table-scroll {
    width: 100%;
    overflow-x: auto;
  }

  .hos-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .hos-table th {
    background: #f6f5fa;
    padding: 15px 12px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #74758a;
    white-space: nowrap;
  }

  .hos-table td {
    padding: 18px 12px;
    border-bottom: 1px solid #ededf3;
    font-size: 14px;
    color: #454458;
    vertical-align: middle;
  }

  .hos-table .hos-booking-id {
    color: #6d4bc3;
    font-weight: 700;
  }

  .hos-guest,
  .hos-room {
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
  }

  .hos-room {
    color: #514778;
  }

  .hos-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #ede9fe;
    color: #6d28d9;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .hos-status-badge {
    display: inline-flex;
    align-items: center;
    border-radius: 20px;
    padding: 7px 12px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }

  .hos-reservation-actions {
    display: flex;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
  }

  .hos-reservations .hos-action-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    border: 1px solid transparent;
    border-radius: 8px;
    padding: 8px 11px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    line-height: 1.3;
    transition: transform 0.15s ease,
                filter 0.15s ease;
  }

  .hos-reservations .hos-action-button:hover {
    filter: brightness(0.96);
    transform: translateY(-1px);
  }

  .hos-reservations button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .hos-no-action {
    color: #a0a0b0;
  }

  .hos-empty {
    text-align: center;
    padding: 35px 10px;
    color: #77798d;
  }

  .hos-error,
  .hos-success {
    padding: 12px 16px;
    border-radius: 9px;
    margin-bottom: 16px;
    font-size: 14px;
  }

  .hos-error {
    background: #fee2e2;
    color: #b91c1c;
  }

  .hos-success {
    background: #dcfce7;
    color: #15803d;
  }

  .hos-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(24, 22, 45, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
  }

  .hos-modal {
    background: white;
    width: 460px;
    max-width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    padding: 26px;
    border-radius: 18px;
    box-shadow: 0 20px 60px rgba(25, 20, 50, 0.18);
  }

  .hos-modal-header {
    margin-bottom: 20px;
  }

  .hos-close-button {
    background: #f3f1f8;
    border: none;
    color: #514778;
    border-radius: 8px;
    padding: 8px;
    display: inline-flex;
  }

  .hos-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .hos-form label {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: #39364e;
    font-size: 14px;
    font-weight: 600;
  }

  .hos-form input,
  .hos-form select {
    width: 100%;
    padding: 12px;
    border: 1px solid #dcdbe6;
    border-radius: 9px;
    background: white;
    color: #25233e;
    font-size: 14px;
    font-family: inherit;
  }

  .hos-form input:focus,
  .hos-form select:focus,
  .hos-filter-select:focus {
    outline: 2px solid #c4b5fd;
    outline-offset: 1px;
  }

  .hos-modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 8px;
  }

  @media (max-width: 1100px) {
    .hos-summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 600px) {
    .hos-summary-grid {
      grid-template-columns: 1fr;
    }

    .hos-table-card {
      padding: 16px;
    }

    .hos-filter-bar {
      align-items: stretch;
    }

    .hos-filter-select {
      width: 100%;
    }
      
  
  }
`;