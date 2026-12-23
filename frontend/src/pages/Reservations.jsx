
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

function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toLocaleDateString("en-CA");

  const [form, setForm] = useState({
    customerId: "",
    roomId: "",
    checkInDate: today,
    checkOutDate: tomorrow,
  });

  const fetchReservations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API}/reservations`);

      const sorted = [...response.data].sort(
        (a, b) =>
          new Date(b.checkInDate) - new Date(a.checkInDate)
      );

      setReservations(sorted);
    } catch (err) {
      setError("Unable to load reservations. Please check the backend.");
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

  const availableRooms = rooms.filter(
    (room) => room.status?.toUpperCase() === "AVAILABLE"
  );

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openForm = async () => {
    setSuccess("");
    setError("");
    setShowForm(true);
    await fetchFormData();
  };

  const closeForm = () => {
    if (submitting) return;
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.customerId || !form.roomId) {
      setError("Please select both a guest and a room.");
      return;
    }

    if (form.checkOutDate <= form.checkInDate) {
      setError("Check-out date must be after check-in date.");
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

      await axios.post(`${API}/reservations`, requestData);

      setShowForm(false);
      setForm({
        customerId: "",
        roomId: "",
        checkInDate: today,
        checkOutDate: tomorrow,
      });

      setSuccess("Reservation created successfully!");

      await Promise.all([
        fetchReservations(),
        fetchFormData(),
      ]);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to create reservation. Please check your details.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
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

  const filteredReservations = reservations.filter((reservation) => {
    const guest = reservation.customerName || "";
    const room = String(reservation.roomNumber || "");
    const id = String(reservation.id || "");

    const matchesSearch = `${guest} ${room} ${id}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      reservation.status?.toUpperCase() === statusFilter;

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

        <button className="reservation-primary-btn" onClick={openForm}>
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
        <div className="reservation-error">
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
            title="Refresh reservations"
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
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="reservation-empty">
                    Loading reservations...
                  </td>
                </tr>
              ) : filteredReservations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="reservation-empty">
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
                        <span>{reservation.customerName || "Guest"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="reservation-room">
                        <BedDouble size={16} />
                        {reservation.roomNumber || "-"}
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
                        {(reservation.status || "PENDING").replace(
                          "_",
                          " "
                        )}
                      </span>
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
          <div className="reservation-modal">
            <div className="reservation-modal-header">
              <div>
                <h2>New Reservation</h2>
                <p>Enter the guest and booking details.</p>
              </div>

              <button
                className="reservation-close-btn"
                onClick={closeForm}
                disabled={submitting}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="reservation-form-group">
                <label>Select Guest</label>
                <select
                  name="customerId"
                  value={form.customerId}
                  onChange={updateForm}
                  required
                >
                  <option value="">Choose a guest</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName} —{" "}
                      {customer.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reservation-form-group">
                <label>Select Available Room</label>
                <select
                  name="roomId"
                  value={form.roomId}
                  onChange={updateForm}
                  required
                >
                  <option value="">Choose a room</option>
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Room {room.roomNumber} — {room.roomType} — ₹
                      {Number(room.price).toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>

                {availableRooms.length === 0 && (
                  <small className="reservation-hint">
                    No rooms are currently available. Please make a room
                    available before creating a reservation.
                  </small>
                )}
              </div>

              <div className="reservation-form-row">
                <div className="reservation-form-group">
                  <label>Check-in Date</label>
                  <input
                    type="date"
                    name="checkInDate"
                    value={form.checkInDate}
                    min={today}
                    onChange={updateForm}
                    required
                  />
                </div>

                <div className="reservation-form-group">
                  <label>Check-out Date</label>
                  <input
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
                  disabled={submitting || availableRooms.length === 0}
                >
                  {submitting ? "Creating..." : "Create Reservation"}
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


