
import { useState, useEffect } from "react";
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
  Filter,
  X
} from "lucide-react";

function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);

  // Fetch reservations from backend
  const fetchReservations = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "http://localhost:8081/api/reservations"
      );

      setReservations(response.data);
      setError("");
    } catch (err) {
      console.error("Reservations API error:", err);
      setError("Unable to load reservations. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // Format dates
  const formatDate = (date) => {
    if (!date) return "-";
    return date.split("-").reverse().join("-");
  };

  // Format status
  const formatStatus = (status = "") =>
    status
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  // Search and filter
  const filteredReservations = reservations.filter((reservation) => {
    const name = reservation.customerName || "";
    const room = String(reservation.roomNumber || "");
    const id = String(reservation.id || "");

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      room.includes(search) ||
      id.includes(search);

    const matchesFilter =
      filter === "ALL" || reservation.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Summary statistics
  const confirmed = reservations.filter(
    (r) => r.status === "CONFIRMED"
  ).length;

  const checkedIn = reservations.filter(
    (r) => r.status === "CHECKED_IN"
  ).length;

  const checkedOut = reservations.filter(
    (r) => r.status === "CHECKED_OUT"
  ).length;

  const cancelled = reservations.filter(
    (r) => r.status === "CANCELLED"
  ).length;

  const sortedReservations = [...filteredReservations].sort(
    (a, b) => b.checkInDate.localeCompare(a.checkInDate)
  );

  return (
    <div className="page-content reservations-page">

      {/* PAGE HEADING */}
      <section className="reservation-welcome">

        <div>
          <div className="reservation-eyebrow">
            HOTEL OPERATIONS / BOOKINGS
          </div>

          <h2>Reservations Management</h2>

          <p>
            Manage guest bookings, check-ins and check-outs from one place.
          </p>
        </div>

        <button
          className="reservation-primary-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          New Reservation
        </button>

      </section>

      {/* SUMMARY CARDS */}
      <section className="reservation-stats-grid">

        <div className="reservation-stat-card">
          <div className="reservation-stat-top">
            <span>Total Reservations</span>
            <div className="reservation-stat-icon purple">
              <CalendarDays size={21} />
            </div>
          </div>

          <h3>{reservations.length}</h3>
          <p>All bookings</p>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-top">
            <span>Confirmed</span>
            <div className="reservation-stat-icon blue">
              <CheckCircle size={21} />
            </div>
          </div>

          <h3>{confirmed}</h3>
          <p>Confirmed bookings</p>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-top">
            <span>Checked In</span>
            <div className="reservation-stat-icon green">
              <Users size={21} />
            </div>
          </div>

          <h3>{checkedIn}</h3>
          <p>Currently staying</p>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-top">
            <span>Checked Out</span>
            <div className="reservation-stat-icon orange">
              <Clock size={21} />
            </div>
          </div>

          <h3>{checkedOut}</h3>
          <p>{cancelled} cancelled bookings</p>
        </div>

      </section>

      {/* RESERVATIONS TABLE */}
      <section className="panel reservation-list-panel">

        <div className="reservation-list-heading">

          <div>
            <h3>All Reservations</h3>
            <p>View and manage all guest bookings</p>
          </div>

          <button
            className="reservation-refresh-btn"
            onClick={fetchReservations}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "refresh-spinning" : ""}
            />
            Refresh
          </button>

        </div>

        {/* SEARCH AND FILTER */}
        <div className="reservation-toolbar">

          <div className="reservation-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search guest, room or booking ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={15} />
              </button>
            )}
          </div>

          <div className="reservation-filter-box">
            <Filter size={16} />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="CHECKED_OUT">Checked Out</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

        </div>

        {/* TABLE */}
        {loading ? (

          <div className="reservation-empty-state">
            Loading reservations...
          </div>

        ) : error ? (

          <div className="reservation-empty-state reservation-error">
            {error}
            <button onClick={fetchReservations}>Try again</button>
          </div>

        ) : sortedReservations.length === 0 ? (

          <div className="reservation-empty-state">
            <CalendarDays size={30} />
            <h4>No reservations found</h4>
            <p>Try changing your search or status filter.</p>
          </div>

        ) : (

          <div className="table-scroll reservation-table-scroll">

            <table className="reservation-table">

              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>GUEST DETAILS</th>
                  <th>ROOM</th>
                  <th>CHECK-IN</th>
                  <th>CHECK-OUT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>

                {sortedReservations.map((reservation) => {

                  const initials = (reservation.customerName || "Guest")
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  const statusClass = (reservation.status || "")
                    .toLowerCase()
                    .replaceAll("_", "-");

                  return (

                    <tr key={reservation.id}>

                      <td>
                        <span className="booking-id">
                          RES-{reservation.id}
                        </span>
                      </td>

                      <td>
                        <div className="reservation-guest">

                          <div className="reservation-guest-avatar">
                            {initials}
                          </div>

                          <div>
                            <strong>
                              {reservation.customerName}
                            </strong>
                            <span>
                              Guest ID: {reservation.customerId}
                            </span>
                          </div>

                        </div>
                      </td>

                      <td>
                        <div className="reservation-room">
                          <BedDouble size={17} />
                          Room {reservation.roomNumber}
                        </div>
                      </td>

                      <td>{formatDate(reservation.checkInDate)}</td>

                      <td>{formatDate(reservation.checkOutDate)}</td>

                      <td>
                        <span className={`reservation-status ${statusClass}`}>
                          <i />
                          {formatStatus(reservation.status)}
                        </span>
                      </td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          </div>

        )}

        <div className="reservation-list-footer">
          <span>
            Showing <strong>{sortedReservations.length}</strong> of{" "}
            <strong>{reservations.length}</strong> reservations
          </span>
        </div>

      </section>

      {/* NEW RESERVATION PLACEHOLDER */}
      {showForm && (
        <div
          className="reservation-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="reservation-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="reservation-modal-heading">
              <div>
                <h3>New Reservation</h3>
                <p>Create a new guest booking.</p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="reservation-modal-info">
              <CalendarDays size={22} />
              <div>
                <strong>Booking form coming next</strong>
                <p>
                  The reservation creation form will be connected to your
                  backend in the next step.
                </p>
              </div>
            </div>

            <button
              className="reservation-primary-btn modal-close-btn"
              onClick={() => setShowForm(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Reservations;

