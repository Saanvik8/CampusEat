import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

function Menu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [paymentMode, setPaymentMode] = useState("Online");
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    const fetchMenuAndRestaurant = async () => {
      try {
        const [menuRes, resList] = await Promise.all([
          API.get(`/menu/${restaurantId}`),
          API.get("/restaurants")
        ]);

        setItems(menuRes.data);

        const currentRes = resList.data.find(
          (r) => String(r.restaurant_id) === String(restaurantId)
        );
        setRestaurant(currentRes || { Restaurant_Name: "Campus Canteen", Address: "Food Court" });
      } catch (err) {
        console.error("Failed to load menu", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuAndRestaurant();
  }, [restaurantId]);

  // Cart operations
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.item_id === item.item_id || c.Item_Name === item.Item_Name
      );
      if (existing) {
        return prev.map((c) =>
          c.item_id === item.item_id || c.Item_Name === item.Item_Name
            ? { ...c, qty: c.qty + 1 }
            : c
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (name, delta) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.Item_Name === name) {
            const newQty = c.qty + delta;
            return newQty > 0 ? { ...c, qty: newQty } : null;
          }
          return c;
        })
        .filter(Boolean);
    });
  };

  const subtotal = cart.reduce((sum, item) => sum + Number(item.Price) * item.qty, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty! Please add items to your tray.");
      return;
    }

    const studentRaw = localStorage.getItem("student");
    if (!studentRaw) {
      alert("Please log in with your student account to place an order.");
      navigate("/login");
      return;
    }

    const student = JSON.parse(studentRaw);
    setPlacingOrder(true);

    try {
      const orderId = Math.floor(Math.random() * 90000) + 10000;
      const orderPayload = {
        order_id: orderId,
        total: subtotal,
        student_id: student.student_id,
        restaurant_id: Number(restaurantId)
      };

      await API.post("/order", orderPayload);

      // Fetch assigned delivery partner
      let riderName = "Campus Rider";
      try {
        const riderRes = await API.get(`/delivery/${restaurantId}`);
        if (riderRes.data && riderRes.data.Name) {
          riderName = riderRes.data.Name;
        }
      } catch (riderErr) {
        console.warn("Rider lookup fallback", riderErr);
      }

      setOrderSuccess({
        orderId,
        total: subtotal,
        riderName,
        paymentMode,
        hostel: student.Hostel_Name || "Hostel Block"
      });

      // Clear cart
      setCart([]);
    } catch (err) {
      console.error("Order error", err);
      alert("Failed to place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="main-content">
      <div className="app-container" style={{ paddingTop: "20px" }}>
        {/* Navigation Breadcrumb */}
        <button
          onClick={() => navigate("/restaurants")}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            fontWeight: 600,
            marginBottom: "14px",
            fontSize: "0.82rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "5px"
          }}
        >
          &larr; Back to all cafeterias
        </button>

        {/* Restaurant Header Card */}
        <div className="menu-header-card">
          <div className="menu-header-info">
            <h1>{restaurant ? restaurant.Restaurant_Name : "Loading..."}</h1>
            <p>{restaurant ? restaurant.Address : "Campus Location"}</p>
          </div>

          <div className="menu-header-badges">
            <div className="info-chip">Avg. 15–20 Mins</div>
            <div className="info-chip" style={{ color: "var(--secondary)" }}>
              Free Hostel Drop-off
            </div>
            <div className="info-chip">UPI &bull; Cash Accepted</div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
            <p style={{ fontSize: "0.95rem" }}>Loading cafeteria dishes...</p>
          </div>
        ) : (
          <div className="menu-content-grid">
            {/* Left: Dishes List */}
            <div className="dishes-card">
              <h2>Menu Items ({items.length})</h2>

              {items.length === 0 ? (
                <p style={{ textAlign: "center", padding: "30px 0", color: "var(--text-muted)" }}>
                  No dishes currently listed for this cafeteria.
                </p>
              ) : (
                items.map((item, idx) => {
                  const cartItem = cart.find(
                    (c) => c.item_id === item.item_id || c.Item_Name === item.Item_Name
                  );

                  return (
                    <div key={item.item_id || idx} className="dish-row-item">
                      <div className="dish-info">
                        <h4>{item.Item_Name}</h4>
                        <span className="dish-price">₹{item.Price}</span>
                      </div>

                      {cartItem ? (
                        <div className="qty-counter-wrap">
                          <button
                            className="counter-btn"
                            onClick={() => updateQty(item.Item_Name, -1)}
                          >
                            -
                          </button>
                          <span className="counter-num">{cartItem.qty}</span>
                          <button
                            className="counter-btn"
                            onClick={() => updateQty(item.Item_Name, 1)}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          className="add-dish-btn"
                          onClick={() => addToCart(item)}
                        >
                          + Add
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Right: Sticky Cart Tray */}
            <div className="cart-panel-sticky">
              <h3>Order Tray</h3>

              {cart.length === 0 ? (
                <div style={{ textAlign: "center", padding: "26px 10px", color: "var(--text-muted)" }}>
                  <p style={{ fontWeight: 600, fontSize: "0.88rem" }}>Your tray is empty</p>
                  <small style={{ color: "var(--text-light)" }}>
                    Select dishes from the menu to build your meal order.
                  </small>
                </div>
              ) : (
                <>
                  <div className="cart-items-scroll">
                    {cart.map((c) => (
                      <div key={c.Item_Name} className="cart-line-item">
                        <div>
                          <div className="cart-item-title">{c.Item_Name}</div>
                          <div className="cart-item-calc">
                            ₹{c.Price} &times; {c.qty}
                          </div>
                        </div>

                        <div className="qty-counter-wrap" style={{ padding: "2px 5px" }}>
                          <button
                            className="counter-btn"
                            style={{ width: "22px", height: "22px", fontSize: "0.8rem" }}
                            onClick={() => updateQty(c.Item_Name, -1)}
                          >
                            -
                          </button>
                          <span className="counter-num" style={{ fontSize: "0.82rem" }}>
                            {c.qty}
                          </span>
                          <button
                            className="counter-btn"
                            style={{ width: "22px", height: "22px", fontSize: "0.8rem" }}
                            onClick={() => updateQty(c.Item_Name, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Payment Method Selector */}
                  <div style={{ marginTop: "10px" }}>
                    <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-secondary)", letterSpacing: "0.4px" }}>
                      PAYMENT METHOD
                    </label>
                    <div className="payment-toggle-grid">
                      <input
                        type="radio"
                        id="pay-opt-online"
                        name="pay"
                        value="Online"
                        className="pay-card-radio"
                        checked={paymentMode === "Online"}
                        onChange={(e) => setPaymentMode(e.target.value)}
                      />
                      <label htmlFor="pay-opt-online" className="pay-card-label">
                        <span>Online UPI</span>
                        <small style={{ fontWeight: 400, color: "var(--text-muted)" }}>GPay, Card</small>
                      </label>

                      <input
                        type="radio"
                        id="pay-opt-cash"
                        name="pay"
                        value="Cash"
                        className="pay-card-radio"
                        checked={paymentMode === "Cash"}
                        onChange={(e) => setPaymentMode(e.target.value)}
                      />
                      <label htmlFor="pay-opt-cash" className="pay-card-label">
                        <span>Cash on Delivery</span>
                        <small style={{ fontWeight: 400, color: "var(--text-muted)" }}>Pay at hostel</small>
                      </label>
                    </div>
                  </div>

                  {/* Bill Breakdown */}
                  <div className="bill-breakdown">
                    <div className="bill-row">
                      <span>Item Total</span>
                      <span>₹{subtotal}</span>
                    </div>
                    <div className="bill-row">
                      <span>Hostel Delivery</span>
                      <span style={{ color: "var(--secondary)", fontWeight: 700 }}>FREE</span>
                    </div>
                    <div className="bill-row total">
                      <span>Grand Total</span>
                      <span className="highlight">₹{subtotal}</span>
                    </div>
                  </div>

                  <button
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginTop: "14px" }}
                    onClick={handlePlaceOrder}
                    disabled={placingOrder}
                  >
                    {placingOrder ? "Dispatching..." : "Confirm & Place Order &rarr;"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Order Confirmation Modal */}
      {orderSuccess && (
        <div className="modal-backdrop-wrap">
          <div className="modal-receipt-box">
            <div className="modal-check-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-main)", marginBottom: "4px" }}>
              Order Confirmed
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>
              Sent to the cafeteria kitchen for preparation.
            </p>

            <div className="receipt-summary-block">
              <p><b>Order Ref:</b> #{orderSuccess.orderId}</p>
              <p><b>Total Amount:</b> ₹{orderSuccess.total} ({orderSuccess.paymentMode})</p>
              <p><b>Assigned Rider:</b> {orderSuccess.riderName}</p>
              <p><b>Destination:</b> {orderSuccess.hostel}</p>
              <p style={{ color: "var(--secondary)", fontWeight: 700, marginTop: "6px" }}>
                Estimated delivery: 15–20 minutes
              </p>
            </div>

            <button
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => {
                setOrderSuccess(null);
                navigate("/restaurants");
              }}
            >
              Done & Return to Cafeterias
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Menu;
