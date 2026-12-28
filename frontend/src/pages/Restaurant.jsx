import { useEffect, useState } from "react";
import axios from "axios";
import {
  Utensils,
  Plus,
  Pencil,
  Trash2,
  ShoppingBag,
  RefreshCw,
  X,
  CheckCircle,
  Clock,
  ChefHat,
} from "lucide-react";
import "./Restaurant.css";

const API = "http://localhost:8081/api";

const emptyMenuForm = {
  name: "",
  description: "",
  category: "MAIN_COURSE",
  price: "",
  available: true,
};

function Restaurant() {
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);

  const [menuForm, setMenuForm] = useState(emptyMenuForm);
  const [editingId, setEditingId] = useState(null);

  const [reservationId, setReservationId] = useState("");
  const [quantities, setQuantities] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [menuResponse, ordersResponse] = await Promise.all([
        axios.get(`${API}/menu`),
        axios.get(`${API}/orders`),
      ]);

      setMenu(menuResponse.data);
      setOrders(ordersResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load restaurant data. Check whether your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMenuInput = (e) => {
    const { name, value, type, checked } = e.target;

    setMenuForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveMenuItem = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...menuForm,
        price: Number(menuForm.price),
      };

      if (editingId) {
        await axios.put(`${API}/menu/${editingId}`, payload);
        setMessage("Menu item updated successfully.");
      } else {
        await axios.post(`${API}/menu`, payload);
        setMessage("Menu item added successfully.");
      }

      setMenuForm(emptyMenuForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save menu item."
      );
    }
  };

  const editMenuItem = (item) => {
    setEditingId(item.id);
    setMenuForm({
      name: item.name || "",
      description: item.description || "",
      category: item.category || "MAIN_COURSE",
      price: item.price ?? "",
      available: item.available ?? true,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteMenuItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) {
      return;
    }

    try {
      await axios.delete(`${API}/menu/${id}`);
      setMessage("Menu item deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this item. It may be linked to an existing order."
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setMenuForm(emptyMenuForm);
  };

  const updateQuantity = (menuItemId, value) => {
    setQuantities((previous) => ({
      ...previous,
      [menuItemId]: Math.max(0, Number(value)),
    }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    const items = menu
      .filter((item) => item.available && Number(quantities[item.id]) > 0)
      .map((item) => ({
        menuItemId: item.id,
        quantity: Number(quantities[item.id]),
      }));

    if (!reservationId) {
      setError("Please enter a reservation ID.");
      return;
    }

    if (items.length === 0) {
      setError("Please select at least one food item.");
      return;
    }

    try {
      await axios.post(`${API}/orders`, {
        reservationId: Number(reservationId),
        items,
      });

      setMessage("Food order placed successfully!");
      setReservationId("");
      setQuantities({});
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place order. Check the reservation ID and selected items."
      );
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/orders/${id}/status`, { status });
      setMessage(`Order #${id} updated to ${status}.`);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update order status."
      );
    }
  };

  const cancelOrder = async (id) => {
    if (!window.confirm(`Cancel order #${id}?`)) return;

    try {
      await axios.patch(`${API}/orders/${id}/cancel`);
      setMessage(`Order #${id} cancelled.`);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel this order. Served orders cannot be cancelled."
      );
    }
  };

  const totalMenuItems = menu.length;
  const availableItems = menu.filter((item) => item.available).length;
  const activeOrders = orders.filter(
    (order) => !["SERVED", "CANCELLED"].includes(order.status)
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "SERVED"
  ).length;

  if (loading) {
    return <div className="restaurant-loading">Loading restaurant...</div>;
  }

  return (
    <div className="restaurant-page">
      <div className="restaurant-header">
        <div>
          <p className="restaurant-eyebrow">HOTELOS MANAGEMENT</p>
          <h1>Restaurant Management</h1>
          <p>Manage your menu, food orders and kitchen operations.</p>
        </div>

        <button className="restaurant-refresh" onClick={fetchData}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="restaurant-alert error-alert">
          {error}
          <button onClick={() => setError("")}><X size={16} /></button>
        </div>
      )}

      {message && (
        <div className="restaurant-alert success-alert">
          <CheckCircle size={17} />
          {message}
          <button onClick={() => setMessage("")}><X size={16} /></button>
        </div>
      )}

      <div className="restaurant-stats">
        <div className="restaurant-stat-card">
          <div className="stat-icon purple"><Utensils /></div>
          <div>
            <span>Total Menu Items</span>
            <h2>{totalMenuItems}</h2>
          </div>
        </div>

        <div className="restaurant-stat-card">
          <div className="stat-icon green"><CheckCircle /></div>
          <div>
            <span>Available Items</span>
            <h2>{availableItems}</h2>
          </div>
        </div>

        <div className="restaurant-stat-card">
          <div className="stat-icon orange"><Clock /></div>
          <div>
            <span>Active Orders</span>
            <h2>{activeOrders}</h2>
          </div>
        </div>

        <div className="restaurant-stat-card">
          <div className="stat-icon blue"><ChefHat /></div>
          <div>
            <span>Completed Orders</span>
            <h2>{completedOrders}</h2>
          </div>
        </div>
      </div>

      {/* MENU MANAGEMENT */}
      <section className="restaurant-section">
        <div className="section-heading">
          <div>
            <h2>Menu Management</h2>
            <p>Add and manage restaurant food items.</p>
          </div>
        </div>

        <form className="menu-form" onSubmit={saveMenuItem}>
          <h3>{editingId ? "Edit Menu Item" : "Add New Menu Item"}</h3>

          <div className="menu-form-grid">
            <label>
              Food Name
              <input
                name="name"
                value={menuForm.name}
                onChange={handleMenuInput}
                placeholder="e.g. Paneer Tikka"
                required
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={menuForm.category}
                onChange={handleMenuInput}
                required
              >
                <option value="STARTER">Starter</option>
                <option value="MAIN_COURSE">Main Course</option>
                <option value="BREAD">Bread</option>
                <option value="DESSERT">Dessert</option>
                <option value="BEVERAGE">Beverage</option>
              </select>
            </label>

            <label>
              Price (₹)
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={menuForm.price}
                onChange={handleMenuInput}
                placeholder="Enter price"
                required
              />
            </label>

            <label className="availability-checkbox">
              <input
                type="checkbox"
                name="available"
                checked={menuForm.available}
                onChange={handleMenuInput}
              />
              Available for ordering
            </label>
          </div>

          <label className="description-field">
            Description
            <textarea
              name="description"
              value={menuForm.description}
              onChange={handleMenuInput}
              placeholder="Describe the food item..."
              rows="2"
            />
          </label>

          <div className="menu-form-actions">
            {editingId && (
              <button
                type="button"
                className="secondary-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

            <button type="submit" className="primary-btn">
              <Plus size={17} />
              {editingId ? "Save Changes" : "Add Menu Item"}
            </button>
          </div>
        </form>

        <div className="menu-grid">
          {menu.length === 0 ? (
            <p className="empty-state">No menu items found. Add your first item above.</p>
          ) : (
            menu.map((item) => (
              <div className="menu-card" key={item.id}>
                <div className="menu-card-top">
                  <span className="category-tag">
                    {(item.category || "").replaceAll("_", " ")}
                  </span>
                  <span className={`availability-tag ${item.available ? "available" : "unavailable"}`}>
                    {item.available ? "Available" : "Unavailable"}
                  </span>
                </div>

                <h3>{item.name}</h3>
                <p>{item.description || "No description provided."}</p>

                <div className="menu-card-bottom">
                  <strong>₹{Number(item.price).toFixed(2)}</strong>

                  <div>
                    <button
                      className="icon-btn edit-btn"
                      onClick={() => editMenuItem(item)}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="icon-btn delete-btn"
                      onClick={() => deleteMenuItem(item.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* CREATE FOOD ORDER */}
      <section className="restaurant-section">
        <div className="section-heading">
          <div>
            <h2>Create Food Order</h2>
            <p>Select food items and associate them with a reservation.</p>
          </div>
        </div>

        <form onSubmit={placeOrder} className="create-order-form">
          <label className="reservation-field">
            Reservation ID
            <input
              type="number"
              min="1"
              value={reservationId}
              onChange={(e) => setReservationId(e.target.value)}
              placeholder="Enter reservation ID"
              required
            />
          </label>

          <div className="order-menu-grid">
            {menu.filter((item) => item.available).map((item) => (
              <div className="order-menu-item" key={item.id}>
                <div>
                  <h4>{item.name}</h4>
                  <span>₹{Number(item.price).toFixed(2)}</span>
                </div>

                <input
                  type="number"
                  min="0"
                  value={quantities[item.id] || ""}
                  onChange={(e) => updateQuantity(item.id, e.target.value)}
                  placeholder="Qty"
                  aria-label={`Quantity for ${item.name}`}
                />
              </div>
            ))}
          </div>

          <button type="submit" className="primary-btn place-order-btn">
            <ShoppingBag size={17} />
            Place Order
          </button>
        </form>
      </section>

      {/* ORDER TRACKING */}
      <section className="restaurant-section">
        <div className="section-heading">
          <div>
            <h2>Food Orders</h2>
            <p>Monitor and update restaurant orders.</p>
          </div>
        </div>

        <div className="orders-list">
          {orders.length === 0 ? (
            <p className="empty-state">No food orders found.</p>
          ) : (
            orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <h3>Order #{order.id}</h3>
                    <p>Reservation #{order.reservationId}</p>
                    <span>
                      {order.orderedAt
                        ? new Date(order.orderedAt).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  <span className={`order-status status-${(order.status || "").toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>

                <div className="order-items">
                  {(order.items || []).map((item, index) => (
                    <div className="order-item-row" key={`${item.menuItemId}-${index}`}>
                      <span>{item.itemName} × {item.quantity}</span>
                      <strong>
                        ₹{Number(
                          item.subtotal ?? item.unitPrice * item.quantity
                        ).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <strong>
                    Total: ₹{Number(order.totalAmount).toFixed(2)}
                  </strong>

                  <div className="order-actions">
                    {order.status !== "SERVED" &&
                      order.status !== "CANCELLED" && (
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          aria-label={`Update order ${order.id} status`}
                        >
                          <option value="PLACED">Placed</option>
                          <option value="PREPARING">Preparing</option>
                          <option value="READY">Ready</option>
                          <option value="SERVED">Served</option>
                        </select>
                      )}

                    {order.status !== "SERVED" &&
                      order.status !== "CANCELLED" && (
                        <button
                          className="cancel-order-btn"
                          onClick={() => cancelOrder(order.id)}
                        >
                          Cancel Order
                        </button>
                      )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Restaurant;