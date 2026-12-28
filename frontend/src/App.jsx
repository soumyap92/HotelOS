import { useState, useEffect } from "react";
import axios from "axios";

import Rooms from "./pages/Rooms";
import Reservations from "./pages/Reservations";
import Customers from "./pages/Customers";
import Restaurant from "./pages/Restaurant";

import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  Users,
  Utensils,
  ClipboardList,
  Wallet,
  BarChart3,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ArrowUpRight,
  Menu,
  Sparkles
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import "./App.css";

// Sidebar Navigation
const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Rooms", icon: BedDouble },
  { name: "Reservations", icon: CalendarDays },
  { name: "Customers", icon: Users },
  { name: "Restaurant", icon: Utensils },
  { name: "Housekeeping", icon: ClipboardList },
  { name: "Staff", icon: Users },
  { name: "Billing", icon: Wallet },
  { name: "Analytics", icon: BarChart3 }
];

// Temporary revenue chart data
const revenueData = [
  { day: "Mon", revenue: 18000 },
  { day: "Tue", revenue: 24000 },
  { day: "Wed", revenue: 21000 },
  { day: "Thu", revenue: 32000 },
  { day: "Fri", revenue: 28000 },
  { day: "Sat", revenue: 42000 },
  { day: "Sun", revenue: 38000 }
];

function App() {
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dashboard API states
  const [dashboard, setDashboard] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);

  // Recent Reservations API states
  const [reservations, setReservations] = useState([]);
  const [reservationsLoading, setReservationsLoading] = useState(true);
  const [reservationsError, setReservationsError] = useState("");

  // Fetch Dashboard and Revenue
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dashboardResponse, revenueResponse] =
          await Promise.all([
            axios.get("http://localhost:8081/api/dashboard"),
            axios.get("http://localhost:8081/api/analytics/revenue")
          ]);

        setDashboard(dashboardResponse.data);
        setRevenue(revenueResponse.data);
        setApiError("");
      } catch (error) {
        console.error("Dashboard API error:", error);
        setApiError("Unable to load live hotel data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Fetch Recent Reservations
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8081/api/reservations"
        );

        setReservations(response.data);
        setReservationsError("");
      } catch (error) {
        console.error("Reservations API error:", error);
        setReservationsError("Unable to load reservations.");
      } finally {
        setReservationsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  // Room calculations
  const totalRooms = Number(dashboard?.totalRooms || 0);
  const occupiedRooms = Number(dashboard?.occupiedRooms || 0);
  const availableRooms = Number(dashboard?.availableRooms || 0);

  const reservedRooms = dashboard
    ? Math.max(0, totalRooms - occupiedRooms - availableRooms)
    : 0;

  const occupancyRate = totalRooms > 0
    ? ((occupiedRooms / totalRooms) * 100).toFixed(1)
    : "0.0";

  const occupiedPercentage = totalRooms > 0
    ? (occupiedRooms / totalRooms) * 100
    : 0;

  const reservedPercentage = totalRooms > 0
    ? (reservedRooms / totalRooms) * 100
    : 0;

  const availablePercentage = totalRooms > 0
    ? (availableRooms / totalRooms) * 100
    : 0;

  // Currency formatter
  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // Dashboard Cards
  const stats = [
    {
      label: "Total Rooms",
      value: dashboard?.totalRooms ?? "—",
      change: "Live data",
      icon: BedDouble,
      color: "purple"
    },
    {
      label: "Occupancy Rate",
      value: dashboard ? `${occupancyRate}%` : "—",
      change: "Live data",
      icon: Users,
      color: "blue"
    },
    {
      label: "Total Reservations",
      value: dashboard?.totalReservations ?? "—",
      change: "Live data",
      icon: CalendarDays,
      color: "lavender"
    },
    {
      label: "Total Revenue",
      value: revenue
        ? formatCurrency(revenue.totalRevenue)
        : "—",
      change: "Live data",
      icon: Wallet,
      color: "indigo"
    }
  ];

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-icon">
            <BedDouble size={23} />
          </div>

          <div>
            <h2>HotelOS</h2>
            <span>MANAGEMENT SUITE</span>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  active === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActive(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {active === item.name && (
                  <span className="active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="upgrade-card">
            <Sparkles size={19} />
            <strong>HotelOS Pro</strong>
            <p>Manage your hotel operations in one place.</p>
          </div>

          <div className="profile">
            <div className="avatar">AD</div>

            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP HEADER */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                HotelOS / <strong>{active}</strong>
              </div>

              <h1>
                {active === "Dashboard"
                  ? "Dashboard Overview"
                  : active}
              </h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>

            <button className="notification">
              <Bell size={19} />
              <i />
            </button>

            <div className="top-avatar">AD</div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        {/* ROOMS PAGE */}
        {active === "Rooms" ? (
          <div className="page-content">
            <Rooms />
          </div>

        /* RESERVATIONS PAGE */
        ) : active === "Reservations" ? (
          <div className="page-content">
            <Reservations />
          </div>
          ) : active === "Customers" ? (
  <div className="page-content">
    <Customers />
  </div>
  ) : active === "Restaurant" ? (
  <div className="page-content">
    <Restaurant />
  </div>

        /* DASHBOARD PAGE */
        ) : active === "Dashboard" ? (
          <div className="page-content">

            {apiError && (
              <div className="error-message">
                {apiError}
              </div>
            )}

            {/* WELCOME */}
            <section className="welcome-row">
              <div>
                <h2>
                  Good afternoon, Admin <span>✦</span>
                </h2>

                <p>
                  Here's what's happening at your hotel today.
                </p>
              </div>

              <div className="date-chip">
                <CalendarDays size={16} />
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}
              </div>
            </section>

            {/* STATISTICS */}
            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.label}>
                    <div className="stat-top">
                      <span>{stat.label}</span>

                      <div className={`stat-icon ${stat.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>

                    <div className="stat-value">
                      {loading ? "Loading..." : stat.value}
                    </div>

                    <div className="stat-footer">
                      <span className="positive">
                        <ArrowUpRight size={14} />
                        {stat.change}
                      </span>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* REVENUE AND OCCUPANCY */}
            <section className="middle-grid">

              {/* REVENUE */}
              <div className="panel revenue-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Revenue Overview</h3>
                    <p>Track your hotel's financial performance</p>
                  </div>

                  <select defaultValue="This Week">
                    <option>This Week</option>
                    <option>This Month</option>
                    <option>This Year</option>
                  </select>
                </div>

                <div className="revenue-total">
                  {revenue
                    ? formatCurrency(revenue.totalRevenue)
                    : "Loading..."}

                  <span>
                    <ArrowUpRight size={15} />
                    Live
                  </span>
                </div>

                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient
                          id="revenueGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#7967D8"
                            stopOpacity={0.25}
                          />

                          <stop
                            offset="95%"
                            stopColor="#7967D8"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#ECEAF3"
                      />

                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#9692A7",
                          fontSize: 12
                        }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#9692A7",
                          fontSize: 11
                        }}
                        tickFormatter={(value) =>
                          `${value / 1000}k`
                        }
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Revenue"
                        ]}
                      />

                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#7967D8"
                        strokeWidth={3}
                        fill="url(#revenueGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* OCCUPANCY */}
              <div className="panel occupancy-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Room Occupancy</h3>
                    <p>Current room availability</p>
                  </div>

                  <button className="more-button">
                    •••
                  </button>
                </div>

                <div className="occupancy-number">
                  {dashboard ? `${occupancyRate}%` : "Loading..."}
                </div>

                <p className="occupancy-subtitle">
                  Current occupancy rate
                </p>

                <div className="occupancy-bar">
                  <div
                    className="occupied"
                    style={{ width: `${occupiedPercentage}%` }}
                  />

                  <div
                    className="reserved"
                    style={{ width: `${reservedPercentage}%` }}
                  />

                  <div
                    className="available"
                    style={{ width: `${availablePercentage}%` }}
                  />
                </div>

                <div className="occupancy-legend">
                  <div>
                    <i className="legend-purple" />
                    <span>Occupied</span>
                    <strong>{dashboard ? occupiedRooms : "—"}</strong>
                  </div>

                  <div>
                    <i className="legend-blue" />
                    <span>Reserved</span>
                    <strong>{dashboard ? reservedRooms : "—"}</strong>
                  </div>

                  <div>
                    <i className="legend-grey" />
                    <span>Available</span>
                    <strong>{dashboard ? availableRooms : "—"}</strong>
                  </div>
                </div>

                <button
                  className="outline-button"
                  onClick={() => setActive("Rooms")}
                >
                  View all rooms
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </section>

            {/* RECENT RESERVATIONS */}
            <section className="panel reservations-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Reservations</h3>
                  <p>Latest guest booking activity</p>
                </div>

                <button
                  className="view-all"
                  onClick={() => setActive("Reservations")}
                >
                  View all
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>GUEST</th>
                      <th>ROOM</th>
                      <th>CHECK-IN</th>
                      <th>STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reservationsLoading ? (
                      <tr>
                        <td colSpan="5">Loading reservations...</td>
                      </tr>
                    ) : reservationsError ? (
                      <tr>
                        <td colSpan="5">{reservationsError}</td>
                      </tr>
                    ) : reservations.length === 0 ? (
                      <tr>
                        <td colSpan="5">No reservations found.</td>
                      </tr>
                    ) : (
                      [...reservations]
                        .sort((a, b) =>
                          b.checkInDate.localeCompare(a.checkInDate)
                        )
                        .map((reservation) => {
                          const initials = (reservation.customerName || "Guest")
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase();

                          const status = (reservation.status || "UNKNOWN")
                            .toLowerCase()
                            .replaceAll("_", " ");

                          const formattedStatus = status.replace(
                            /\b\w/g,
                            (letter) => letter.toUpperCase()
                          );

                          const checkInDate = reservation.checkInDate
                            ? reservation.checkInDate
                                .split("-")
                                .reverse()
                                .join("-")
                            : "—";

                          return (
                            <tr key={reservation.id}>
                              <td>
                                <div className="guest-cell">
                                  <div className="guest-avatar">
                                    {initials}
                                  </div>

                                  <strong>
                                    {reservation.customerName}
                                  </strong>
                                </div>
                              </td>

                              <td>Room {reservation.roomNumber}</td>

                              <td>{checkInDate}</td>

                              <td>
                                <span
                                  className={`status ${status.replaceAll(" ", "-")}`}
                                >
                                  {formattedStatus}
                                </span>
                              </td>

                              <td>
                                <button
                                  className="row-action"
                                  onClick={() => setActive("Reservations")}
                                >
                                  View reservations
                                </button>
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
              © 2026 HotelOS. All rights reserved.
              <span>Designed for better hospitality.</span>
            </footer>
          </div>

        ) : (
          /* OTHER MODULES */
          <div className="page-content">
            <h2>{active}</h2>
            <p>This module is coming soon.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;