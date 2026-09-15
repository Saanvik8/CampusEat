function DeliveryPopup({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="delivery-toast-box">
      <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <h4 className="toast-title" style={{ margin: 0 }}>New Delivery Assigned</h4>
      </div>
      <p className="toast-line">
        <b>Order ID:</b> #{order.order_id}
      </p>
      <p className="toast-line">
        <b>Drop-off:</b> {order.Hostel_Name}
      </p>
      <p className="toast-line">
        <b>Amount:</b> ₹{order.Total_Amount}
      </p>
      <p style={{ color: "var(--text-light)", fontSize: "0.74rem", marginTop: "4px" }}>
        Received just now
      </p>
      <button className="toast-dismiss-btn" onClick={onClose}>
        Dismiss
      </button>
    </div>
  );
}

export default DeliveryPopup;
