import { useState, useEffect } from "react";
import API from "../services/api";

function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("adminAuth") === "true";
  });
  const [secretKey, setSecretKey] = useState("");
  const [stats, setStats] = useState({ TotalOrders: 0, Revenue: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/orders")
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error("Admin data fetch error", err);
      alert("Failed to load admin analytics. Ensure server.js is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAdminData();
    }
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (secretKey === "admin123") {
      setIsAuthenticated(true);
      sessionStorage.setItem("adminAuth", "true");
    } else {
      alert("Access Denied: Invalid Secret Key");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("adminAuth");
    setSecretKey("");
  };

  const filteredOrders = orders.filter((o) =>
    (o.Student && o.Student.toLowerCase().includes(searchFilter.toLowerCase())) ||
    (o.Restaurant_Name && o.Restaurant_Name.toLowerCase().includes(searchFilter.toLowerCase())) ||
    String(o.order_id).includes(searchFilter)
  );

  if (!isAuthenticated) {
    return (
      <div className="main-content">
        <div className="page-header-banner">
          <div className="app-container">
            <h1>Campus Operations Portal</h1>
            <p>Authorized access for cafeteria managers &amp; administrators</p>
          </div>
        </div>

        <div className="app-container" style={{ padding: "30px 20px" }}>
          <div style={{ maxWidth: "400px", margin: "0 auto" }}>
            <div className="portal-card">
              <div style={{ textAlign: "center", marginBottom: "16px" }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-main)" }}>
                  Admin Authorization
                </h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                  Enter administrative key to access live order analytics.
                </p>
              </div>

              <form onSubmit={handleLogin}>
                <div className="form-group" style={{ marginBottom: "16px" }}>
                  <label>Admin Secret Key</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Enter key..."
                    value={secretKey}
                    onChange={(e) => setSecretKey(e.target.value)}
                    required
                  />
                  <small style={{ color: "var(--text-light)", display: "block", marginTop: "4px", fontSize: "0.74rem" }}>
                    Default key: <code>admin123</code>
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  Access Dashboard &rarr;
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
      <div className="page-header-banner">
        <div className="app-container">
          <div className="page-header-row">
            <div>
              <h1>Dining Operations Dashboard</h1>
              <p>Real-time transaction logs and campus-wide revenue metrics</p>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                className="btn-secondary"
                style={{ padding: "7px 14px", fontSize: "0.8rem", color: "var(--text-main)", border: "1px solid var(--border-light)" }}
                onClick={loadAdminData}
              >
                Refresh
              </button>
              <button
                className="btn-secondary"
                style={{ padding: "7px 14px", fontSize: "0.8rem", color: "var(--primary)", border: "1px solid var(--border-light)" }}
                onClick={handleLogout}
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="app-container">
        {/* KPI Metrics */}
        <div className="kpi-cards-grid">
          <div className="kpi-card revenue">
            <small>Total Campus Revenue</small>
            <div className="kpi-num">
              ₹{stats.Revenue ? Number(stats.Revenue).toLocaleString() : 0}
            </div>
            <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "4px" }}>
              Gross payments collected
            </span>
          </div>

          <div className="kpi-card">
            <small>Total Orders Placed</small>
            <div className="kpi-num">{stats.TotalOrders || 0}</div>
            <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "4px" }}>
              Across all hostel blocks
            </span>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="portal-card">
          <div className="portal-top-bar">
            <h2>Transaction Records</h2>
            <div className="search-bar-wrap" style={{ maxWidth: "260px" }}>
              <span className="search-icon-pos">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                className="search-bar-input"
                style={{ padding: "7px 12px 7px 34px", fontSize: "0.8rem" }}
                placeholder="Filter orders..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
              Updating records...
            </p>
          ) : filteredOrders.length === 0 ? (
            <p style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
              No orders matched your filter.
            </p>
          ) : (
            <div className="data-table-container" style={{ marginTop: "16px" }}>
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Order Ref</th>
                    <th>Student Name</th>
                    <th>Cafeteria</th>
                    <th>Amount</th>
                    <th>Order Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.order_id}>
                      <td>
                        <span style={{ fontWeight: 700 }}>#{o.order_id}</span>
                      </td>
                      <td>{o.Student || "Campus Student"}</td>
                      <td>{o.Restaurant_Name || "Dining Hall"}</td>
                      <td>
                        <span style={{ fontWeight: 800, color: "var(--primary)" }}>
                          ₹{o.Total_Amount}
                        </span>
                      </td>
                      <td style={{ color: "var(--text-muted)" }}>
                        {o.Order_date ? new Date(o.Order_date).toLocaleDateString() : "Today"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;