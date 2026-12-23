
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  CalendarDays,
  Users,
  CheckCircle,
  Clock,
  BedDouble,
  RefreshCw,
  X,
} from "lucide-react";

const API = "http://localhost:8081/api";

const localDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDefaultForm = () => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    customerId: "",
    roomId: "",
    checkInDate: localDate(today),
    checkOutDate: localDate(tomorrow),
  };
};

function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getDefaultForm);

  const today = localDate(new Date());

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    return (
      data?.detail ||
      data?.message ||
      data?.error ||
      fallback
    );
  };

  // READ: Load reservations
  const fetchReservations = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API}/reservations`
      );

      const sorted = [...response.data].sort(
        (a, b) => b.id - a.id
      );

      setReservations(sorted);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load reservations.")
      );
    } finally {
      setLoading(false);
    }
  };

  // Load customers and rooms
  const fetchFormData = async () => {
    try {
      const [customerResponse, roomResponse] =
        await Promise.all([
          axios.get(`${API}/customers`),
          axios.get(`${API}/rooms`),
        ]);

      setCustomers(customerResponse.data);
      setRooms(roomResponse.data);
      return true;
    } catch (err) {
      setFormError("Unable to load customers or rooms.");
      return false;
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // Available rooms
  const availableRooms = rooms.filter(
    (room) => room.status?.toUpperCase() === "AVAILABLE"
  );

  // Open create form
  const openCreateForm = async () => {
    setEditingId(null);
    setForm(getDefaultForm());
    setError("");
    setFormError("");
    setSuccess("");
    setShowForm(true);

    await fetchFormData();
  };

  // Open edit form
  const openEditForm = async (reservation) => {
    setEditingId(reservation.id);
    setError("");
    setFormError("");
    setSuccess("");

    setForm({
      customerId: String(reservation.customerId),
      roomId: String(reservation.roomId),
      checkInDate: reservation.checkInDate,
      checkOutDate: reservation.checkOutDate,
    });

    setShowForm(true);
    await fetchFormData();
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setEditingId(null);
    setFormError("");
  };

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CREATE / UPDATE
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setError("");
    setSuccess("");

    if (!form.customerId || !form.roomId) {
      setFormError("Please select a guest and a room.");
      return;
    }

    if (!form.checkInDate || !form.checkOutDate) {
      setFormError("Please select both dates.");
      return;
    }

    if (form.checkInDate < today) {
      setFormError("Check-in cannot be in the past.");
      return;
    }

    if (form.checkOutDate <= form.checkInDate) {
      setFormError("Check-out must be after check-in.");
      return;
    }

    const requestData = {
      customerId: Number(form.customerId),
      roomId: Number(form.roomId),
      checkInDate: form.checkInDate,
      checkOutDate: form.checkOutDate,
    };

    try {
      setSubmitting(true);

      if (editingId !== null) {
        await axios.put(
          `${API}/reservations/${editingId}`,
          requestData
        );

        setSuccess("Reservation updated successfully!");
      } else {
        await axios.post(
          `${API}/reservations`,
          requestData
        );

        setSuccess("Reservation created successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(getDefaultForm());

      await fetchReservations();
    } catch (err) {
      setFormError(
        getErrorMessage(err, "Unable to save reservation.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // CANCEL / CHECK-IN / CHECK-OUT
  const handleAction = async (id, action) => {
    const messages = {
      cancel: `Cancel reservation #${id}?`,
      "check-in": `Check in guest for reservation #${id}?`,
      "check-out": `Check out guest for reservation #${id}?`,
    };

    if (!window.confirm(messages[action])) return;

    try {
      setActionId(id);
      setError("");
      setSuccess("");

      await axios.patch(
        `${API}/reservations/${id}/${action}`
      );

      const successMessages = {
        cancel: "Reservation cancelled successfully!",
        "check-in": "Guest checked in successfully!",
        "check-out": "Guest checked out successfully!",
      };

      setSuccess(successMessages[action]);

      await fetchReservations();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to perform this action.")
      );
    } finally {
      setActionId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "confirmed";
      case "CHECKED_IN":
        return "checked-in";
      case "CHECKED_OUT":
        return "checked-out";
      case "CANCELLED":
        return "cancelled";
      default:
        return "pending";
    }
  };

  const filteredReservations = reservations.filter((r) => {
    const searchText = [
      r.customerName,
      r.roomNumber,
      r.id,
    ].join(" ").toLowerCase();

    const matchesSearch = searchText.includes(
      search.trim().toLowerCase()
    );

    const matchesStatus =
      statusFilter === "ALL" || r.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const confirmedCount = reservations.filter(
    (r) => r.status === "CONFIRMED"
  ).length;

  const checkedInCount = reservations.filter(
    (r) => r.status === "CHECKED_IN"
  ).length;

  const checkedOutCount = reservations.filter(
    (r) => r.status === "CHECKED_OUT"
  ).length;

  return (
    <div className="reservations-page">
      <div className="reservations-header">
        <div>
          <h1>Reservations</h1>
          <p>Manage guest bookings and room reservations.</p>
        </div>

        <button
          className="reservation-primary-btn"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          New Reservation
        </button>
      </div>

      {success && (
        <div className="reservation-success">
          <CheckCircle size={18} />
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="reservation-error" role="alert">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="reservation-stats">
        <div className="reservation-stat-card">
          <div className="reservation-stat-icon purple">
            <CalendarDays />
          </div>
          <div>
            <p>Total Reservations</p>
            <h2>{reservations.length}</h2>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <p>Confirmed</p>
            <h2>{confirmedCount}</h2>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon blue">
            <Users />
          </div>
          <div>
            <p>Checked In</p>
            <h2>{checkedInCount}</h2>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon orange">
            <Clock />
          </div>
          <div>
            <p>Checked Out</p>
            <h2>{checkedOutCount}</h2>
          </div>
        </div>
      </div>

      <div className="reservation-table-card">
        <div className="reservation-table-header">
          <div>
            <h2>All Reservations</h2>
            <p>View and search all guest bookings.</p>
          </div>

          <button
            className="reservation-refresh-btn"
            onClick={fetchReservations}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div className="reservation-filters">
          <div className="reservation-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search guest, room or booking ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="CHECKED_OUT">Checked Out</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="reservation-table-wrapper">
          <table className="reservation-table">
            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>GUEST</th>
                <th>ROOM</th>
                <th>CHECK-IN</th>
                <th>CHECK-OUT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="reservation-empty">
                    Loading reservations...
                  </td>
                </tr>
              ) : filteredReservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="reservation-empty">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                filteredReservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="booking-id">
                      #{reservation.id}
                    </td>

                    <td>
                      <div className="reservation-guest">
                        <div className="guest-avatar">
                          {(reservation.customerName || "G")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <span>
                          {reservation.customerName || "Guest"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="reservation-room">
                        <BedDouble size={16} />
                        {reservation.roomNumber}
                      </div>
                    </td>

                    <td>{reservation.checkInDate}</td>
                    <td>{reservation.checkOutDate}</td>

                    <td>
                      <span
                        className={`reservation-status ${getStatusClass(
                          reservation.status
                        )}`}
                      >
                        {(reservation.status || "PENDING")
                          .replaceAll("_", " ")}
                      </span>
                    </td>

                    <td>
                      <div className="reservation-actions">
                        {reservation.status === "CONFIRMED" && (
                          <>
                            <button
                              className="action-edit"
                              disabled={actionId !== null}
                              onClick={() =>
                                openEditForm(reservation)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="action-checkin"
                              disabled={actionId !== null}
                              onClick={() =>
                                handleAction(
                                  reservation.id,
                                  "check-in"
                                )
                              }
                            >
                              Check-in
                            </button>

                            <button
                              className="action-cancel"
                              disabled={actionId !== null}
                              onClick={() =>
                                handleAction(
                                  reservation.id,
                                  "cancel"
                                )
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {reservation.status === "CHECKED_IN" && (
                          <button
                            className="action-checkout"
                            disabled={actionId !== null}
                            onClick={() =>
                              handleAction(
                                reservation.id,
                                "check-out"
                              )
                            }
                          >
                            Check-out
                          </button>
                        )}

                        {["CHECKED_OUT", "CANCELLED"].includes(
                          reservation.status
                        ) && <span>—</span>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="reservation-modal-overlay">
          <div
            className="reservation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-modal-title"
          >
            <div className="reservation-modal-header">
              <div>
                <h2 id="reservation-modal-title">
                  {editingId !== null
                    ? "Edit Reservation"
                    : "New Reservation"}
                </h2>
                <p>Enter the guest and booking details.</p>
              </div>

              <button
                type="button"
                className="reservation-close-btn"
                onClick={closeForm}
                disabled={submitting}
              >
                <X size={21} />
              </button>
            </div>

            {formError && (
              <div className="reservation-error" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="reservation-form-group">
                <label htmlFor="customerId">Select Guest</label>

                <select
                  id="customerId"
                  name="customerId"
                  value={form.customerId}
                  onChange={updateForm}
                  required
                >
                  <option value="">Choose a guest</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName}
                      {" — "}{customer.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reservation-form-group">
                <label htmlFor="roomId">
                  Select Available Room
                </label>

                <select
                  id="roomId"
                  name="roomId"
                  value={form.roomId}
                  onChange={updateForm}
                  required
                >
                  <option value="">Choose a room</option>

                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Room {room.roomNumber} — {room.roomType}
                      {" — ₹"}
                      {Number(room.price).toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>

                {availableRooms.length === 0 && (
                  <small className="reservation-hint">
                    No rooms are currently available.
                  </small>
                )}
              </div>

              <div className="reservation-form-row">
                <div className="reservation-form-group">
                  <label htmlFor="checkInDate">
                    Check-in Date
                  </label>

                  <input
                    id="checkInDate"
                    type="date"
                    name="checkInDate"
                    value={form.checkInDate}
                    min={today}
                    onChange={updateForm}
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label htmlFor="checkOutDate">
                    Check-out Date
                  </label>

                  <input
                    id="checkOutDate"
                    type="date"
                    name="checkOutDate"
                    value={form.checkOutDate}
                    min={form.checkInDate || today}
                    onChange={updateForm}
                    required
                  />
                </div>
              </div>

              <div className="reservation-form-actions">
                <button
                  type="button"
                  className="reservation-cancel-btn"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="reservation-primary-btn"
                  disabled={
                    submitting || availableRooms.length === 0
                  }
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

export default Reservations;
