import { useState, useEffect, useRef } from "react";
import API from "../services/api";
import DeliveryPopup from "../components/Delieverypopup";

function Staff() {
  const [staffUser, setStaffUser] = useState(() => {
    try {
      const stored = localStorage.getItem("staffUser");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [deliveryIdInput, setDeliveryIdInput] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(null);

  const knownOrderIds = useRef(new Set());
  const initialLoadDone = useRef(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const sid = deliveryIdInput.trim();
    if (!sid) return alert("Please enter your Delivery ID");

    try {
      const res = await API.get(`/staff/login/${sid}`);
      if (res.data) {
        setStaffUser(res.data);
        localStorage.setItem("staffUser", JSON.stringify(res.data));
        window.dispatchEvent(new Event("authChange"));
      }
    } catch (err) {
      console.error(err);
      alert("Delivery ID not found. Please check your assigned ID (e.g. 301, 302).");
    }
  };

  const handleLogout = () => {
    setStaffUser(null);
    localStorage.removeItem("staffUser");
    window.dispatchEvent(new Event("authChange"));
    knownOrderIds.current.clear();
    initialLoadDone.current = false;
    setOrders([]);
  };

  const fetchOrders = async (showLoadingSpinner = false) => {
    if (!staffUser) return;
    if (showLoadingSpinner) setLoading(true);

    try {
      const res = await API.get(`/staff/orders/${staffUser.delivery_id}`);
      const fetchedOrders = res.data || [];

      // Check for incoming new orders (trigger popup)
      if (initialLoadDone.current) {
        for (const o of fetchedOrders) {
          if (!knownOrderIds.current.has(o.order_id)) {
            setNewOrderAlert(o);
            break;
          }
        }
      }

      fetchedOrders.forEach((o) => knownOrderIds.current.add(o.order_id));
      initialLoadDone.current = true;
      setOrders(fetchedOrders);
    } catch (err) {
      console.error("Failed to fetch staff deliveries", err);
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    if (staffUser) {
      fetchOrders(true);

      const interval = setInterval(() => {
        fetchOrders(false);
      }, 15000);

      return () => clearInterval(interval);
    }
  }, [staffUser]);

  const markDelivered = async (orderId) => {
    try {
      await API.put(`/staff/deliver/${orderId}`);
      fetchOrders(false);
    } catch (err) {
      console.error(err);
      alert("Could not update order status.");
    }
  };

  const totalAssigned = orders.length;
  const deliveredCount = orders.filter((o) => o.Order_status === "Delivered").length;
  const pendingCount = orders.filter((o) => o.Order_status !== "Delivered").length;

  if (!staffUser) {
    return (
      <div className="main-content">
        <div className="page-header-banner">
          <div className="app-container">
            <h1>Delivery Staff Portal</h1>
            <p>On-campus rider dispatch and hostel drop-off management</p>
          </div>
        </div>

        <div className="app-container" style={{ padding: "30px 20px" }}>
          <div style={{ maxWidth: "400px", margin: "0 auto" }}>
            <div className="portal-card">
              <div style={{ textAlign: "center", marginBottom: "16px" }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-main)" }}>
                  Rider Sign In
                </h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                  Enter your Delivery ID to see assigned orders.
                </p>
              </div>

              <form onSubmit={handleLogin}>
                <div className="form-group" style={{ marginBottom: "16px" }}>
                  <label>Delivery ID Number</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 301, 302..."
                    value={deliveryIdInput}
                    onChange={(e) => setDeliveryIdInput(e.target.value)}
                    required
                  />
                  <small style={{ color: "var(--text-light)", display: "block", marginTop: "4px", fontSize: "0.74rem" }}>
                    Sample IDs: <code>301</code>, <code>302</code>, <code>303</code>
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: "100%", justifyContent: "center", background: "var(--secondary)" }}
                >
                  Access Deliveries &rarr;
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <DeliveryPopup
        order={newOrderAlert}
        onClose={() => setNewOrderAlert(null)}
      />

      {/* Header Banner */}
      <div className="page-header-banner">
        <div className="app-container">
          <div className="page-header-row">
            <div>
              <h1>Rider Portal: {staffUser.Name}</h1>
              <p>
                <b>Assigned Area:</b> {staffUser.Delivery_area} &bull; <b>Cafeteria:</b> {staffUser.Restaurant_Name}
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                className="btn-secondary"
                style={{ padding: "7px 14px", fontSize: "0.8rem", color: "var(--text-main)", border: "1px solid var(--border-light)" }}
                onClick={() => fetchOrders(true)}
              >
                Refresh
              </button>
              <button
                className="btn-secondary"
                style={{ padding: "7px 14px", fontSize: "0.8rem", color: "var(--primary)", border: "1px solid var(--border-light)" }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="app-container">
        {/* Metric Cards */}
        <div className="kpi-cards-grid">
          <div className="kpi-card">
            <small>Total Assigned</small>
            <div className="kpi-num">{totalAssigned}</div>
          </div>

          <div className="kpi-card success">
            <small>Successfully Delivered</small>
            <div className="kpi-num">{deliveredCount}</div>
          </div>

          <div className="kpi-card pending">
            <small>Pending Drop-offs</small>
            <div className="kpi-num">{pendingCount}</div>
          </div>
        </div>

        {/* Deliveries Table */}
        <div className="portal-card">
          <div className="portal-top-bar">
            <h2>Current Assigned Deliveries</h2>
            <span style={{ fontSize: "0.78rem", color: "var(--secondary)", fontWeight: 700 }}>
              Live 15s polling active
            </span>
          </div>

          {loading ? (
            <p style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
              Checking assigned orders...
            </p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
              <p style={{ fontWeight: 600 }}>No deliveries assigned at the moment.</p>
              <small style={{ color: "var(--text-light)" }}>
                Orders placed from your cafeteria will appear here automatically.
              </small>
            </div>
          ) : (
            <div className="data-table-container" style={{ marginTop: "16px" }}>
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Order Ref</th>
                    <th>Student Name</th>
                    <th>Hostel Block</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const isPending =
                      o.Order_status !== "Delivered" && o.Order_status !== "Cancelled";

                    return (
                      <tr key={o.order_id}>
                        <td>
                          <span style={{ fontWeight: 700 }}>#{o.order_id}</span>
                        </td>
                        <td>{o.Student_Name || "Student"}</td>
                        <td>
                          <span style={{ fontWeight: 700, color: "var(--text-main)" }}>
                            {o.Hostel_Name}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 800 }}>₹{o.Total_Amount}</span>
                        </td>
                        <td>
                          <span className={`status-pill ${o.Order_status}`}>
                            {o.Order_status}
                          </span>
                        </td>
                        <td>
                          {isPending ? (
                            <button
                              className="action-deliver-btn"
                              onClick={() => markDelivered(o.order_id)}
                            >
                              Mark Delivered
                            </button>
                          ) : (
                            <span style={{ color: "var(--secondary)", fontWeight: 700, fontSize: "0.8rem" }}>
                              Delivered
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Staff;