import { useEffect, useState } from "react";
import axios from "axios";

import {
  BedDouble,
  CheckCircle,
  Users,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  X,
  IndianRupee,
} from "lucide-react";

const API = "http://localhost:8081/api/rooms";

const initialForm = {
  roomNumber: "",
  roomType: "",
  price: "",
  status: "AVAILABLE",
};

const statusStyles = {
  AVAILABLE: {
    background: "#dcfce7",
    color: "#15803d",
  },
  OCCUPIED: {
    background: "#dbeafe",
    color: "#2563eb",
  },
  MAINTENANCE: {
    background: "#fef3c7",
    color: "#b45309",
  },
  DIRTY: {
    background: "#fee2e2",
    color: "#dc2626",
  },
};

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.response?.data?.detail ||
    "Unable to complete the request. Check the backend.";

  const fetchRooms = async () => {
    setLoading(true);

    try {
      const response = await axios.get(API);

      setRooms(
        [...response.data].sort((a, b) =>
          String(a.roomNumber).localeCompare(
            String(b.roomNumber),
            undefined,
            { numeric: true }
          )
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (room) => {
    setEditingId(room.id);

    setForm({
      roomNumber: String(room.roomNumber),
      roomType: room.roomType,
      price: String(room.price),
      status: room.status,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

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

    if (!form.roomNumber.trim() || !form.roomType.trim()) {
      setError("Room number and room type are required.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) ||
        Number(form.price) <= 0) {
      setError("Enter a valid room price.");
      return;
    }

    const payload = {
      roomNumber: form.roomNumber.trim(),
      roomType: form.roomType.trim().toUpperCase(),
      price: Number(form.price),
      status: form.status,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await axios.put(`${API}/${editingId}`, payload);
        setSuccess("Room updated successfully.");
      } else {
        await axios.post(API, payload);
        setSuccess("Room added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchRooms();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const refreshRooms = async () => {
    setError("");
    setSuccess("");
    await fetchRooms();
  };

  const roomTypes = [
    ...new Set(
      rooms.map((room) => room.roomType).filter(Boolean)
    ),
  ].sort();

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = String(room.roomNumber)
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      room.status === statusFilter;

    const matchesType =
      typeFilter === "ALL" ||
      room.roomType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const summary = [
    {
      label: "Total Rooms",
      value: rooms.length,
      icon: BedDouble,
      background: "#ede9fe",
      color: "#6d28d9",
    },
    {
      label: "Available Rooms",
      value: rooms.filter(
        (room) => room.status === "AVAILABLE"
      ).length,
      icon: CheckCircle,
      background: "#dcfce7",
      color: "#15803d",
    },
    {
      label: "Occupied Rooms",
      value: rooms.filter(
        (room) => room.status === "OCCUPIED"
      ).length,
      icon: Users,
      background: "#dbeafe",
      color: "#2563eb",
    },
  ];

  return (
    <div className="room-management">
      <style>{roomCSS}</style>

      <div className="room-page-header">
        <div>
          <h1>Rooms Management</h1>
          <p>Manage room inventory, pricing and availability.</p>
        </div>

        <button
          type="button"
          className="room-primary-btn"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Room
        </button>
      </div>

      {error && !showModal && (
        <div className="room-error">{error}</div>
      )}

      {success && (
        <div className="room-success">{success}</div>
      )}

      {/* Summary cards */}
      <div className="room-summary-grid">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div className="room-summary-card" key={item.label}>
              <div
                className="room-summary-icon"
                style={{
                  background: item.background,
                  color: item.color,
                }}
              >
                <Icon size={27} />
              </div>

              <div>
                <div className="room-summary-label">
                  {item.label}
                </div>

                <div className="room-summary-value">
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Room inventory */}
      <div className="room-inventory-card">
        <div className="room-inventory-header">
          <div>
            <h2>Room Inventory</h2>
            <p>View and manage all hotel rooms.</p>
          </div>

          <button
            type="button"
            className="room-secondary-btn"
            onClick={refreshRooms}
            disabled={loading || saving}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Search and filters */}
        <div className="room-filter-bar">
          <div className="room-search">
            <Search size={19} color="#9293a6" />

            <input
              type="text"
              placeholder="Search room number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="room-filter-select"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="ALL">All Room Types</option>

            {roomTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            className="room-filter-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="DIRTY">Dirty</option>
          </select>
        </div>

        {loading ? (
          <div className="room-empty">Loading rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="room-empty">No rooms found.</div>
        ) : (
          <div className="room-table-scroll">
            <table className="room-table">
              <thead>
                <tr>
                  <th>Room ID</th>
                  <th>Room Number</th>
                  <th>Room Type</th>
                  <th>Price / Night</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRooms.map((room) => {
                  const badgeStyle = statusStyles[room.status] || {
                    background: "#e5e7eb",
                    color: "#475569",
                  };

                  return (
                    <tr key={room.id}>
                      <td className="room-id">
                        #{room.id}
                      </td>

                      <td>
                        <div className="room-number">
                          <span className="room-bed-icon">
                            <BedDouble size={18} />
                          </span>

                          {room.roomNumber}
                        </div>
                      </td>

                      <td>
                        <span className="room-type-badge">
                          {room.roomType}
                        </span>
                      </td>

                      <td className="room-price">
                        ₹{Number(room.price).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          className="room-status-badge"
                          style={badgeStyle}
                        >
                          {room.status?.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="room-edit-btn"
                          onClick={() => openEditModal(room)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Room Modal */}
      {showModal && (
        <div className="room-modal-overlay">
          <div
            className="room-modal"
            role="dialog"
            aria-modal="true"
            aria-label={editingId !== null ? "Edit room" : "Add room"}
          >
            <div className="room-modal-header">
              <h2>
                {editingId !== null ? "Edit Room" : "Add Room"}
              </h2>

              <button
                type="button"
                className="room-close-btn"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form className="room-form" onSubmit={handleSubmit}>
              {error && (
                <div className="room-error">{error}</div>
              )}

              <label>
                Room Number
                <input
                  type="text"
                  name="roomNumber"
                  placeholder="e.g. 102"
                  value={form.roomNumber}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Room Type
                <input
                  type="text"
                  name="roomType"
                  list="room-type-options"
                  placeholder="e.g. DELUXE"
                  value={form.roomType}
                  onChange={handleChange}
                  required
                />

                <datalist id="room-type-options">
                  {[...new Set([
                    ...roomTypes,
                    "STANDARD",
                    "DELUXE",
                    "SUITE",
                  ])].map((type) => (
                    <option key={type} value={type} />
                  ))}
                </datalist>
              </label>

              <label>
                Price per Night (INR)
                <input
                  type="number"
                  name="price"
                  min="1"
                  step="0.01"
                  placeholder="e.g. 2500"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Room Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  {[...new Set([
                    "AVAILABLE",
                    "OCCUPIED",
                    "MAINTENANCE",
                    "DIRTY",
                    form.status,
                  ])].filter(Boolean).map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>

              <div className="room-modal-actions">
                <button
                  type="button"
                  className="room-secondary-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="room-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Room"
                    : "Add Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const roomCSS = `
  .room-management {
    width: 100%;
    color: #25233e;
    font-family: inherit;
  }

  .room-management * {
    box-sizing: border-box;
  }

  .room-management button {
    font-family: inherit;
    cursor: pointer;
  }

  .room-page-header,
  .room-inventory-header,
  .room-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .room-page-header {
    margin-bottom: 26px;
  }

  .room-page-header h1 {
    font-size: 30px;
    margin: 0 0 6px;
    color: #25233e;
  }

  .room-page-header p,
  .room-inventory-header p {
    color: #77798d;
    font-size: 15px;
    margin: 0;
  }

  .room-management .room-primary-btn,
  .room-management .room-secondary-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 18px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
  }

  .room-management .room-primary-btn {
    background: #6c4bd3;
    color: white;
    border: 1px solid #6c4bd3;
  }

  .room-management .room-primary-btn:hover {
    background: #593bb8;
  }

  .room-management .room-secondary-btn {
    background: white;
    color: #50466f;
    border: 1px solid #e1dfea;
  }

  .room-management .room-secondary-btn:hover {
    background: #f5f3ff;
  }

  .room-summary-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    margin-bottom: 30px;
  }

  .room-summary-card {
    background: white;
    border: 1px solid #e5e5ee;
    border-radius: 16px;
    padding: 22px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: 0 3px 10px rgba(35,30,65,0.03);
  }

  .room-summary-icon {
    width: 54px;
    height: 54px;
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .room-summary-label {
    font-size: 14px;
    color: #77798d;
    margin-bottom: 5px;
  }

  .room-summary-value {
    font-size: 26px;
    font-weight: 700;
    color: #25233e;
  }

  .room-inventory-card {
    background: white;
    border: 1px solid #e5e5ee;
    border-radius: 18px;
    padding: 26px;
    box-shadow: 0 4px 12px rgba(35,30,65,0.03);
  }

  .room-inventory-header {
    margin-bottom: 22px;
  }

  .room-inventory-header h2,
  .room-modal-header h2 {
    font-size: 21px;
    font-weight: 700;
    color: #25233e;
    margin: 0 0 5px;
  }

  .room-filter-bar {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    margin-bottom: 24px;
  }

  .room-search {
    flex: 1;
    min-width: 180px;
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid #dedee8;
    border-radius: 10px;
    padding: 0 14px;
    background: white;
  }

  .room-search input {
    border: none;
    outline: none;
    width: 100%;
    padding: 14px 0;
    font-size: 14px;
    font-family: inherit;
    color: #25233e;
    background: transparent;
  }

  .room-filter-select {
    padding: 13px 15px;
    border: 1px solid #dedee8;
    border-radius: 10px;
    background: white;
    color: #39364e;
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
  }

  .room-table-scroll {
    width: 100%;
    overflow-x: auto;
  }

  .room-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .room-table th {
    background: #f6f5fa;
    padding: 15px 12px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #74758a;
    white-space: nowrap;
  }

  .room-table td {
    padding: 18px 12px;
    border-bottom: 1px solid #ededf3;
    font-size: 14px;
    color: #454458;
    vertical-align: middle;
    white-space: nowrap;
  }

  .room-table .room-id {
    color: #6d4bc3;
    font-weight: 700;
  }

  .room-number {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
  }

  .room-bed-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #ede9fe;
    color: #6d28d9;
  }

  .room-type-badge {
    background: #f1edff;
    color: #6d4bc3;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 600;
  }

  .room-status-badge {
    display: inline-flex;
    border-radius: 20px;
    padding: 7px 12px;
    font-size: 11px;
    font-weight: 700;
  }

  .room-management .room-edit-btn {
    background: #ede9fe;
    color: #6d28d9;
    border: 1px solid #ddd6fe;
    border-radius: 8px;
    padding: 9px 16px;
    font-size: 13px;
    font-weight: 600;
  }

  .room-management .room-edit-btn:hover {
    background: #ddd6fe;
  }

  .room-empty {
    text-align: center;
    padding: 35px 10px;
    color: #77798d;
  }

  .room-error,
  .room-success {
    padding: 12px 16px;
    border-radius: 9px;
    margin-bottom: 16px;
    font-size: 14px;
  }

  .room-error {
    background: #fee2e2;
    color: #b91c1c;
  }

  .room-success {
    background: #dcfce7;
    color: #15803d;
  }

  .room-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(24,22,45,0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
  }

  .room-modal {
    background: white;
    width: 460px;
    max-width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    padding: 26px;
    border-radius: 18px;
    box-shadow: 0 20px 60px rgba(25,20,50,0.18);
  }

  .room-modal-header {
    margin-bottom: 20px;
  }

  .room-close-btn {
    background: #f3f1f8;
    border: none;
    color: #514778;
    border-radius: 8px;
    padding: 8px;
    display: inline-flex;
  }

  .room-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .room-form label {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: #39364e;
    font-size: 14px;
    font-weight: 600;
  }

  .room-form input,
  .room-form select {
    width: 100%;
    padding: 12px;
    border: 1px solid #dcdbe6;
    border-radius: 9px;
    background: white;
    color: #25233e;
    font-size: 14px;
    font-family: inherit;
  }

  .room-form input:focus,
  .room-form select:focus,
  .room-filter-select:focus {
    outline: 2px solid #c4b5fd;
    outline-offset: 1px;
  }

  .room-modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 8px;
  }

  .room-management button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 900px) {
    .room-summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 600px) {
    .room-summary-grid {
      grid-template-columns: 1fr;
    }

    .room-inventory-card {
      padding: 16px;
    }

    .room-filter-select {
      width: 100%;
    }
  }
`;